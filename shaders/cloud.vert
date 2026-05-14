#version 330 core

layout(std140) uniform camera {
    mat4 projection;
    mat4 view;
    mat4 pvm;
    mat4 ortho;
    vec4 position;
};

uniform mat4 model;

layout(location = 0) in vec4 pos;
layout(location = 1) in vec4 v_color;
layout(location = 2) in vec4 normal;
layout(location = 3) in vec4 uv;
layout(location = 4) in vec4 tangent;

out vec4 vtx_color;
out vec3 vtx_normal;
out vec3 vtx_position;
out vec3 vtx_model_position;
out vec2 vtx_uv;
out vec3 vtx_tangent;

void main() {
    vec4 worldPos = model * vec4(pos.xyz, 1.0);
    
    vtx_position = worldPos.xyz;
    vtx_model_position = pos.xyz;
    
    vec4 worldNormal = model * vec4(normal.xyz, 0.0);
    vtx_normal = normalize(worldNormal.xyz);
    
    vec4 worldTangent = model * vec4(tangent.xyz, 0.0);
    vtx_tangent = worldTangent.xyz;
    
    vtx_color = vec4(v_color.rgb, 1.0);
    vtx_uv = uv.xy;

    gl_Position = projection * view * worldPos; 
}