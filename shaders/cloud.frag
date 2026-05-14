#version 330 core

layout(std140) uniform camera {
    mat4 projection;
    mat4 view;
    mat4 pvm;
    mat4 ortho;
    vec4 position;
};

struct light { ivec4 att; vec4 pos; vec4 dir; vec4 amb; vec4 dif; vec4 spec; vec4 atten; vec4 r; };
layout(std140) uniform lights { vec4 amb; ivec4 lt_att; light lt[4]; };

uniform float iTime;
uniform sampler2D tex_color;
uniform sampler2D tex_normal;

in vec4 vtx_color;
in vec3 vtx_normal;
in vec3 vtx_position;
in vec3 vtx_model_position;
in vec2 vtx_uv;
in vec3 vtx_tangent;

out vec4 frag_color;

float hash(float n) { return fract(sin(n) * 753.5453123); }

float noise(vec3 x) {
    vec3 p = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    float n = p.x + p.y * 157.0 + 113.0 * p.z;
    return mix(mix(mix(hash(n + 0.0), hash(n + 1.0), f.x),
                   mix(hash(n + 157.0), hash(n + 158.0), f.x), f.y),
               mix(mix(hash(n + 113.0), hash(n + 114.0), f.x),
                   mix(hash(n + 270.0), hash(n + 271.0), f.x), f.y), f.z);
}

float fbm(vec3 p) {
    float f = 0.0;
    float w = 0.5;
    for (int i = 0; i < 5; i++) {
        f += w * noise(p);
        p *= 2.0;
        w *= 0.5;
    }
    return f;
}

void main()
{
    vec3 camPos  = position.xyz;
    vec3 surfPos = vtx_position;

    vec3 viewDir = normalize(surfPos - camPos);
    vec3 rayDir  = viewDir;

    float maxDepth  = 2.0;
    int   maxSteps  = 64;
    float stepSize  = maxDepth / float(maxSteps);

    vec3 currentPosWorld  = surfPos;
    vec3 currentPosModel  = vtx_model_position;

    float density = 0.0;

    for (int i = 0; i < maxSteps; i++) {

        float r = length(currentPosModel);

        float shell = smoothstep(1.0, 0.6, r);

        float edgeNoise = fbm(currentPosModel * 2.0 + vec3(10.3, 3.7, 1.1));

        float shape = smoothstep(0.2, 0.7, edgeNoise * shell);

        float h = currentPosModel.y;

        float vertical = 1.0 - smoothstep(-0.2, 0.8, h);

        vertical = pow(vertical, 0.7);


        vec3 p = currentPosModel * 3.0 + vec3(iTime * 0.5, 0.0, 0.0);
        float n = fbm(p); // 0~1

        float base = max(n - 0.4, 0.0);

        float localDensity = base * shape * shell * vertical;
        density += localDensity * stepSize * 5.0;

        currentPosWorld  += rayDir * stepSize;
        currentPosModel  += rayDir * stepSize;
    }

    density = clamp(density, 0.0, 4.0);
    float alpha = 1.0 - exp(-density * 1.3);

    if (alpha < 0.02)
        discard;

    vec3 baseColor = vec3(0.9, 0.9, 0.95);
    vec3 tint      = vec3(0.7, 0.72, 0.8);
    vec3 color = mix(tint, baseColor, alpha);

    frag_color = vec4(color, alpha);
}
