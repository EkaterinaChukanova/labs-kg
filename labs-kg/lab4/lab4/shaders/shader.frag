#version 450

layout(location = 0) in vec3 fragPos;
layout(location = 1) in vec3 fragNormal;
layout(location = 2) in vec2 fragTexCoord;
layout(location = 3) in vec4 fragPosLightSpace;

layout(location = 0) out vec4 outColor;

layout(binding = 0) uniform UBO {
    mat4 mvp;
    mat4 model;
    mat4 view;
    mat4 proj;
    mat4 lightViewProj;
    vec4 lightDir;
    vec4 lightColor;
    vec4 cameraPos;
    vec4 specColor;
    vec4 ambient;
    vec4 shadowParams;
} ubo;

layout(binding = 1) uniform sampler2D texSampler;
layout(binding = 2) uniform sampler2DShadow shadowMap;

float calculateShadow(vec4 fragPosLS) {
    // РџРµСЂРµРІРѕРґРёРј РёР· clip space РІ NDC, Р·Р°С‚РµРј РІ [0,1]
    vec3 projCoords = fragPosLS.xyz / fragPosLS.w;
    projCoords = projCoords * 0.5 + 0.5;

    // Р—Р° РїСЂРµРґРµР»Р°РјРё РєР°СЂС‚С‹ С‚РµРЅРµР№ вЂ” СЃС‡РёС‚Р°РµРј РѕСЃРІРµС‰С‘РЅРЅС‹Рј
    if (projCoords.z > 1.0 || projCoords.x < 0.0 || projCoords.x > 1.0 ||
        projCoords.y < 0.0 || projCoords.y > 1.0) {
        return 1.0;
    }

    float bias = shadowParams.x;
    // sampler2DShadow: texture(sampler, vec3(uv, depth_ref))
    // РІРѕР·РІСЂР°С‰Р°РµС‚ 1.0 РµСЃР»Рё depth_ref < stored depth (РїСЂРё compareOp = LESS)
    float shadow = texture(shadowMap, vec3(projCoords.xy, projCoords.z - bias));
    return shadow;
}

void main() {
    vec3 N = normalize(fragNormal);
    vec3 L = normalize(-ubo.lightDir.xyz);
    vec3 V = normalize(ubo.cameraPos.xyz - fragPos);
    vec3 H = normalize(L + V);

    float diff = max(dot(N, L), 0.0);
    float shininess = max(ubo.specColor.w, 1.0);
    float spec = pow(max(dot(N, H), 0.0), shininess);
    spec *= step(0.0, dot(N, L));

    vec3 light = ubo.lightColor.rgb * ubo.lightColor.w;
    vec3 base = texture(texSampler, fragTexCoord).rgb;

    float shadow = calculateShadow(fragPosLightSpace);

    vec3 color = ubo.ambient.rgb * base
               + shadow * (diff * base * light + spec * ubo.specColor.rgb * light);

    outColor = vec4(color, 1.0);
}
