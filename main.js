// Define main function (script entry)

function main(config, profileName) {

    const groups = config["proxy-groups"] || [];

    for (const group of groups) {
        // 只处理自动选择类型
        if (
        group.type === "url-test" ||
        group.type === "fallback" ||
        group.type === "load-balance"
        ) {
            // 测速间隔，单位秒
            group.interval = 60;
        }
    }


    // 1. 获取所有节点名称
    const allProxies = config.proxies.map(p => p.name);
    
    // 2. 筛选节点 (请根据你的实际命名习惯修改下面的关键字)
    const keywords = ['新加坡', '日本', '美国', '英国'];
    const smartProxies = config.proxies
        .filter(p => keywords.some(kw => p.name.includes(kw)))
        .map(p => p.name);
        
    // 兜底机制：如果没找到节点，则默认使用第一个节点，防止报错
    if (smartProxies.length === 0) {
        smartProxies.push(allProxies[0]); 
    }

    // 3. 动态创建新的策略组
    const newGroups = [
        {
            name: "SmartGuy",
            //type: "select", // 手动选择节点
            type: "url-test", // 自动选择所有节点中延迟最低的 
            url: "https://www.google.com/generate_204",
            interval: 60,

            proxies: smartProxies
        }
    ];

    // 将新组添加到配置中（放在最前面）
    config["proxy-groups"] = [...newGroups, ...config["proxy-groups"]];

    // 4. 注入分流规则到最前面（保证优先级最高）
    const newRules = [
        "DOMAIN-KEYWORD,openai,SmartGuy",
        "DOMAIN-KEYWORD,chatgpt,SmartGuy",
        "DOMAIN-KEYWORD,gemini,SmartGuy",
        "DOMAIN-KEYWORD,anthropic,SmartGuy",
        "DOMAIN-KEYWORD,claude,SmartGuy",
    ];
    
    // 将新规则插入到原有规则的最前面
    config.rules = [...newRules, ...config.rules];

    return config;
}
