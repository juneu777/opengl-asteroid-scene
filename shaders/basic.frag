#version 330 core

/*default camera matrices. do not modify.*/
layout(std140) uniform camera
{
    mat4 projection;	/*camera's projection matrix*/
    mat4 view;			/*camera's view matrix*/
    mat4 pvm;			/*camera's projection*view*model matrix*/
    mat4 ortho;			/*camera's ortho projection matrix*/
    vec4 position;		/*camera's position in world space*/
};

/* set light ubo. do not modify.*/
struct light
{
	ivec4 att; 
	vec4 pos; // position
	vec4 dir;
	vec4 amb; // ambient intensity
	vec4 dif; // diffuse intensity
	vec4 spec; // specular intensity
	vec4 atten;
	vec4 r;
};
layout(std140) uniform lights
{
	vec4 amb;
	ivec4 lt_att; // lt_att[0] = number of lights
	light lt[4];
};

/*input variables*/
in vec3 vtx_normal; // vtx normal in world space
in vec3 vtx_position; // vtx position in world space
in vec3 vtx_model_position; // vtx position in model space
in vec4 vtx_color;
in vec2 vtx_uv;
in vec3 vtx_tangent;

uniform vec3 ka;            /* object material ambient */
uniform vec3 kd;            /* object material diffuse */
uniform vec3 ks;            /* object material specular */
uniform float shininess;    /* object material shininess */

uniform sampler2D tex_color;   /* texture sampler for color */
uniform sampler2D tex_normal;   /* texture sampler for normal vector */

/*output variables*/
out vec4 frag_color;

vec3 shading_texture_with_phong(light li, vec3 e, vec3 p, vec3 s, vec3 n)
{
    return vec3(0.0);
}

vec3 read_normal_texture()
{
    vec3 normal = texture(tex_normal, vtx_uv).rgb;
    normal = normalize(normal * 2.0 - 1.0);
    return normal;
}

void main()
{
    vec3 e = position.xyz;              // camera
    vec3 p = vtx_position;              // surface pos
    vec3 N = normalize(vtx_normal);     // normal
    vec3 T = normalize(vtx_tangent);    // tangent


    vec3 albedo = texture(tex_color, vtx_uv).rgb;

    vec3 normalTex = texture(tex_normal, vtx_uv).xyz * 2.0 - 1.0;
    normalTex = normalize(normalTex);

    vec3 B = normalize(cross(N, T));
    mat3 TBN = mat3(T, B, N);
    vec3 n = normalize(TBN * normalTex);
    vec3 result = vec3(0.0);

    for(int i=0;i<lt_att[0];i++)
    {
        vec3 L = normalize(lt[i].pos.xyz - p);
        vec3 V = normalize(e - p);
        vec3 R = reflect(-L, n);

        float NdotL = max(dot(n, L), 0.0);
        result +=
            ka * lt[i].amb.rgb +
            kd * lt[i].dif.rgb * NdotL * albedo +
            ks * lt[i].spec.rgb * pow(max(dot(R, V), 0.0), shininess);
    }

    frag_color = vec4(result, 1.0);

}