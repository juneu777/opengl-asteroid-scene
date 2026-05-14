#version 330 core

layout(std140) uniform camera {
    mat4 projection;
    mat4 view;
    mat4 pvm;
    mat4 ortho;
    vec4 position;
};

struct light {
    ivec4 att;
    vec4 pos;
    vec4 dir;
    vec4 amb;
    vec4 dif;
    vec4 spec;
    vec4 atten;
    vec4 r;
};
layout(std140) uniform lights {
    vec4 amb;
    ivec4 lt_att;
    light lt[4];
};

uniform float iTime;
uniform sampler2D tex_color;
uniform sampler2D tex_normal;

in vec4 vtx_color;
in vec3 vtx_normal;
in vec3 vtx_position;       // world-space
in vec3 vtx_model_position; // model-space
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

    float maxDepth  = 2.5;
    int   maxSteps  = 80;
    float stepSize  = maxDepth / float(maxSteps);

    vec3 currentPosModel = vtx_model_position;
    float density     = 0.0;
    float temperature = 0.0;

    vec3 TAIL_DIR = normalize(vec3(1.0, 0.4, 0.0));

    vec3 e1 = TAIL_DIR;
    vec3 tmp = (abs(e1.y) < 0.9) ? vec3(0.0,1.0,0.0)
                                 : vec3(1.0,0.0,0.0);
    vec3 e2 = normalize(cross(tmp, e1));
    vec3 e3 = cross(e1, e2);

    vec3 FLOW_DIR = e1;

    for (int i = 0; i < maxSteps; i++) {

        vec3 q = currentPosModel;

        vec3 qLocal;
        qLocal.x = dot(q, e1);
        qLocal.y = dot(q, e2);
        qLocal.z = dot(q, e3);

        vec3 qScaled = qLocal;
        qScaled.x *= 0.7;
        qScaled.y *= 1.6;
        qScaled.z *= 1.6;
        float r = length(qScaled);

        float core  = smoothstep(0.7, 0.0, r);
        float shell = smoothstep(1.5, 0.6, r);


        float h = qLocal.x;
        float alongTail = 1.0 - smoothstep(-0.4, 1.4, h);
        alongTail = pow(alongTail, 0.6);

        float speed = 2.0;
        vec3 p = qLocal * 6.0 - FLOW_DIR * iTime * speed;


        float n = fbm(p);
        float base = max(n - 0.35, 0.0);

        float local = base * core * shell * alongTail;

        density     += local * stepSize * 28.0;
        temperature += local * stepSize * 32.0;

        currentPosModel += rayDir * stepSize;
    }

    density     = clamp(density,     0.0, 12.0);
    temperature = clamp(temperature, 0.0, 12.0);

    float alpha = 1.0 - exp(-density * 1.8);
    if (alpha < 0.02) discard;

    float t = clamp(temperature / 4.0, 0.0, 1.0);

    vec3 colInner = vec3(3.0, 2.5, 1.8);   
    vec3 colMid   = vec3(2.0, 1.0, 0.2);   
    vec3 colOuter = vec3(0.4, 0.05, 0.01); 

    vec3 hotColor = mix(colMid, colInner, t);
    vec3 color    = mix(colOuter, hotColor, clamp(density / 4.0, 0.0, 1.0));

    frag_color = vec4(color * alpha, alpha);
}
