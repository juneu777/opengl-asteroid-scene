#version 330 core

uniform vec2 iResolution;
uniform float iTime;
uniform int iFrame;

in vec3 vtx_pos; // [-1, 1]
in vec2 vtx_uv; // [0, 1]

out vec4 frag_color;

#define NUM_STAR      100.0    // background twinkling stars
#define NUM_EMISSION   40.0    // particles in one explosion
#define NUM_FIREWORKS   10.0    // how many falling stars
#define DURATION       3.0     // period for each firework

#define PI     3.14159265
#define TWO_PI 6.28318530

const vec2 g = vec2(0.0, -0.5);


float hash1d(float t)
{
    t += 1.0;
    return fract(sin(t * 674.3) * 453.2);
}

vec2 hash2d(float t)
{
    t += 1.0;
    float x = fract(sin(t * 674.3) * 453.2);
    float y = fract(sin((t + x) * 714.3) * 263.2);
    return vec2(x, y);
}

vec3 hash3d(float t)
{
    t += 1.0;
    float x = fract(sin(t * 674.3) * 453.2);
    float y = fract(sin((t + x) * 714.3) * 263.2);
    float z = fract(sin((t + y) * 134.3) * 534.2);
    return vec3(x, y, z);
}

vec2 hash2d_polar(float t)
{
    t += 1.0;
    float a = fract(sin(t * 674.3) * 453.2) * TWO_PI;
    float d = fract(sin((t + a) * 714.3) * 263.2);
    return vec2(cos(a), sin(a)) * d;
}

vec3 renderParticle(vec2 fragPos, vec2 particlePos, float brightness, vec3 color)
{
    float d = length(fragPos - particlePos);
    float decay = 1.0 / (d + 0.001);
    return color * brightness * decay;
}


vec3 renderStars(vec2 uv)
{
    vec3 fragColor = vec3(0.0);
    float t = iTime;

    for (float i = 0.0; i < NUM_STAR; i += 1.0)
    {
        vec2 pos = hash2d(i) * 2.0 - 1.0; 

        float brightness = 0.0015;
        brightness *= sin(1.5 * t + i) * 0.5 + 0.5; 
        vec3 color = vec3(0.15, 0.71, 0.92);      

        fragColor += renderParticle(uv, pos, brightness, color);
    }

    return fragColor;
}

vec2 moveParticle(vec2 initPos, vec2 initVel, float t)
{
    return initPos + initVel * t + 0.5 * g * t * t;
}

vec3 simSingleParticle(vec2 fragPos, vec2 initPos, vec2 initVel, float t, float brightness, vec3 color)
{
    vec2 pos = moveParticle(initPos, initVel, t);
    return renderParticle(fragPos, pos, brightness, color);
}

vec3 simSingleFirework(vec2 fragPos, vec2 launchPos, vec2 launchVel, float t, vec3 color)
{
    vec3 fragColor = vec3(0.0);
    float emitTime = 1.0;  

    if (t < emitTime)
    {
        float brightness = 0.004;
        fragColor += simSingleParticle(fragPos, launchPos, launchVel, t, brightness, color);
    }

    else
    {
        float emitT  = t - emitTime;
        vec2  emitPos = moveParticle(launchPos, launchVel, emitTime);

        for (float i = 0.0; i < NUM_EMISSION; i += 1.0)
        {
            vec2 emitVel = hash2d_polar(i + 37.0) * 0.7;
            float flicker    = 0.5 + 0.5 * sin(emitT * 6.0 + i * 10.0);
            float fade       = max(0.0, 1.0 - emitT * 0.8);
            float brightness = 0.002 * flicker * fade;

            fragColor += simSingleParticle(fragPos, emitPos, emitVel, emitT, brightness, color);
        }
    }
    return fragColor;
}

vec3 renderFireworks(vec2 fragPos)
{
    vec3 fragColor = vec3(0.0);

    for (float i = 0.0; i < NUM_FIREWORKS; i += 1.0)
    {
        float launchTime = i * 0.9;            
        float relTime    = iTime - launchTime;
        float t          = mod(relTime, DURATION);
        float idx        = floor(relTime / DURATION);

        float x = (hash1d(idx * 3.17 + i * 5.0) - 0.5) * 1.6;
        vec2  launchPos = vec2(x, 1.1);

        float vx = (hash1d(idx + 2.3 + i) - 0.5) * 0.3;
        float vy = -(hash1d(idx + 5.7 + i) * 0.4 + 0.8);
        vec2  launchVel = vec2(vx, vy);

        vec3 base = vec3(1.0, 0.9, 0.6); 
        vec3 tint = 0.7 + 0.3 * hash3d(launchTime + idx);
        vec3 color = base * tint;

        fragColor += simSingleFirework(fragPos, launchPos, launchVel, t, color);
    }

    return fragColor;
}

void main()
{
    vec2 fragPos = vtx_pos.xy;


    float y = (fragPos.y + 1.0) * 0.5;
    vec3 topColor    = vec3(0.02, 0.06, 0.15);
    vec3 bottomColor = vec3(0.03, 0.08, 0.20);
    vec3 bg = mix(bottomColor, topColor, y);

    vec3 starColor  = renderStars(fragPos);     
    vec3 fireColor  = renderFireworks(fragPos); 

    vec3 finalColor = bg + starColor + fireColor;
    frag_color = vec4(finalColor, 1.0);
}
