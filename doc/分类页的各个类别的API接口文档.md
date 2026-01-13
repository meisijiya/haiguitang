60s API 完整请求与返回格式手册

一、周期资讯类

1. 每天 60 秒读懂世界

- 请求 URL：/v2/60s（JSON 格式）、/v2/60s/rss（RSS 订阅格式）

- 请求方法：GET

- 请求参数：无

- 返回格式（JSON）：

{
"code": 200,
"msg": "success",
"data": {
"date": "2024-01-01",
"content": "今日资讯摘要：1. xxx；2. xxx；3. xxx",
"source": "60s 资讯",
"updateTime": "2024-01-01 08:00:00"
}
}

2. AI 资讯快报

- 请求 URL：/v2/ai-news

- 请求方法：GET

- 请求参数：无

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"date": "2024-01-01",
"list": [
{
"title": "AI 大模型新功能发布",
"content": "xxx",
"source": "ai-bot.cn",
"url": "https://ai-bot.cn/xxx"
}
],
"total": 10
}
}

3. 必应每日壁纸

- 请求 URL：/v2/bing-wallpaper

- 请求方法：GET

- 请求参数：

    - resolution（可选）：分辨率，如 "1920x1080"，默认自动适配

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"date": "2024-01-01",
"url": "https://bing.com/xxx.jpg",
"resolution": "1920x1080",
"copyright": "微软必应",
"description": "今日壁纸主题：xxx"
}
}

4. 当日货币汇率

- 请求 URL：/v2/exchange-rate

- 请求方法：GET

- 请求参数：

    - base（可选）：基准货币，默认 "CNY"

    - target（可选）：目标货币，默认返回主流货币（USD、EUR、GBP 等）

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"updateTime": "2024-01-01 10:00:00",
"base": "CNY",
"rates": [
{
"currency": "USD",
"rate": 0.138,
"desc": "美元"
},
{
"currency": "EUR",
"rate": 0.127,
"desc": "欧元"
}
]
}
}

5. 历史上的今天

- 请求 URL：/v2/history-today

- 请求方法：GET

- 请求参数：

    - month（可选）：月份，默认当前月

    - day（可选）：日期，默认当前日

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"date": "01-01",
"list": [
{
"year": "1999",
"event": "xxx事件",
"source": "百度百科"
}
],
"total": 5
}
}

6. Epic Games 游戏

- 请求 URL：/v2/epic-games

- 请求方法：GET

- 请求参数：无

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"updateTime": "2024-01-01",
"list": [
{
"name": "游戏名称",
"cover": "https://epicgames.com/xxx.jpg",
"startTime": "2024-01-01",
"endTime": "2024-01-08",
"url": "https://epicgames.com/store/xxx"
}
],
"total": 2
}
}

二、实用功能类

1. 黄金价格

- 请求 URL：/v2/gold-price

- 请求方法：GET

- 请求参数：无

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"updateTime": "2024-01-01 15:30:00",
"source": "huangjinjiage.cn",
"list": [
{
"type": "现货黄金",
"price": 480.50,
"unit": "元/克",
"change": "+2.30"
},
{
"type": "黄金T+D",
"price": 478.20,
"unit": "元/克",
"change": "+1.80"
}
]
}
}

2. 汽油价格

- 请求 URL：/v2/gas-price

- 请求方法：GET

- 请求参数：

    - province（可选）：省份名称，默认返回全国平均价

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"updateTime": "2024-01-01",
"source": "qiyoujiage.com",
"province": "全国平均",
"list": [
{
"type": "92#汽油",
"price": 7.58,
"unit": "元/升"
},
{
"type": "95#汽油",
"price": 8.05,
"unit": "元/升"
},
{
"type": "0#柴油",
"price": 7.23,
"unit": "元/升"
}
]
}
}

3. 实时天气

- 请求 URL：/v2/weather/now

- 请求方法：GET

- 请求参数：

    - city（必填）：城市名称，如 "北京"、"上海"

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"city": "北京",
"updateTime": "2024-01-01 14:00:00",
"temperature": 5,
"weather": "晴",
"windDirection": "北风",
"windPower": "3级",
"humidity": 45,
"pressure": 1012,
"visibility": 10
}
}

4. 天气预报

- 请求 URL：/v2/weather/forecast

- 请求方法：GET

- 请求参数：

    - city（必填）：城市名称

    - days（可选）：预报天数，默认 3 天（支持 1-7 天）

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"city": "北京",
"updateTime": "2024-01-01 08:00:00",
"list": [
{
"date": "2024-01-01",
"week": "一",
"weatherDay": "晴",
"weatherNight": "晴",
"tempMax": 8,
"tempMin": -2,
"windDirection": "北风",
"windPower": "3-4级",
"humidity": 40
},
{
"date": "2024-01-02",
"week": "二",
"weatherDay": "多云",
"weatherNight": "阴",
"tempMax": 6,
"tempMin": -3,
"windDirection": "东北风",
"windPower": "2-3级",
"humidity": 50
}
]
}
}

5. 摸鱼日报

- 请求 URL：/v2/moyu-daily

- 请求方法：GET

- 请求参数：无

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"date": "2024-01-01",
"title": "摸鱼日报 · 今日看点",
"content": [
"【科技】xxx",
"【娱乐】xxx",
"【搞笑】xxx",
"【冷知识】xxx"
],
"source": "摸鱼日报官方"
}
}

6. 歌词搜索

- 请求 URL：/v2/lyric/search

- 请求方法：GET

- 请求参数：

    - keyword（必填）：歌曲名或歌手名

    - page（可选）：页码，默认 1

    - size（可选）：每页数量，默认 10

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"keyword": "七里香",
"page": 1,
"size": 10,
"total": 3,
"list": [
{
"songName": "七里香",
"singer": "周杰伦",
"album": "七里香",
"lyric": "窗外的麻雀...",
"url": "https://y.qq.com/n/ryqq/songDetail/xxx"
}
]
}
}

7. Whois 查询

- 请求 URL：/v2/whois

- 请求方法：GET

- 请求参数：

    - domain（必填）：域名，如 "baidu.com"

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"domain": "baidu.com",
"registrar": "MarkMonitor Inc.",
"registerTime": "1999-10-11",
"expireTime": "2030-10-11",
"status": "ok",
"nameServers": ["ns1.baidu.com", "ns2.baidu.com"],
"contact": {
"registrantName": "Beijing Baidu Netcom Science and Technology Co., Ltd.",
"registrantEmail": "dns-admin@baidu.com"
}
}
}

8. 生成二维码

- 请求 URL：/v2/qrcode/generate

- 请求方法：GET

- 请求参数：

    - content（必填）：二维码内容（文本、URL 等）

    - size（可选）：尺寸，如 200x200，默认 300x300

    - logo（可选）：是否添加 logo，0=无，1=有，默认 0

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"qrcodeUrl": "https://60s-api.viki.moe/xxx.png",
"content": "https://baidu.com",
"size": "300x300",
"logo": 0
}
}

9. 百度百科词条

- 请求 URL：/v2/baike

- 请求方法：GET

- 请求参数：

    - keyword（必填）：词条关键词

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"keyword": "人工智能",
"summary": "人工智能（Artificial Intelligence），英文缩写为AI...",
"cover": "https://baike.baidu.com/pic/xxx.jpg",
"url": "https://baike.baidu.com/item/人工智能/xxx",
"tags": ["科技", "计算机", "前沿技术"]
}
}

10. 在线翻译

- 请求 URL：/v2/translate

- 请求方法：GET

- 请求参数：

    - q（必填）：待翻译文本

    - from（可选）：源语言，默认 "auto"（自动检测）

    - to（可选）：目标语言，默认 "zh-CN"（中文）

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"q": "Hello World",
"from": "en",
"to": "zh-CN",
"translation": "你好，世界",
"phonetic": "həˈləʊ wɜːld",
"explains": [
{
"partOfSpeech": "短语",
"meaning": "用于表达问候或展示程序运行正常"
}
],
"source": "有道翻译"
}
}

11. 在线翻译支持的语言列表

- 请求 URL：/v2/translate/languages

- 请求方法：GET

- 请求参数：无

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"source": "有道翻译",
"languages": [
{
"code": "auto",
"name": "自动检测"
},
{
"code": "zh-CN",
"name": "中文"
},
{
"code": "en",
"name": "英语"
},
{
"code": "ja",
"name": "日语"
}
],
"total": 109
}
}

12. 公网 IP 地址

- 请求 URL：/v2/ip

- 请求方法：GET

- 请求参数：无

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"ip": "123.123.123.123",
"location": "中国 北京 北京 电信",
"isp": "中国电信",
"longitude": 116.4074,
"latitude": 39.9042
}
}

13. 链接 OG 信息

- 请求 URL：/v2/og-info

- 请求方法：GET

- 请求参数：

    - url（必填）：目标链接

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"url": "https://baidu.com",
"title": "百度一下，你就知道",
"description": "全球最大的中文搜索引擎、致力于让网民更便捷地获取信息，找到所求...",
"image": "https://baidu.com/img/xxx.png",
"siteName": "百度",
"type": "website"
}
}

14. 哈希/解压/压缩

- 请求 URL：/v2/hash-compress

- 请求方法：POST

- 请求参数（Form Data）：

    - type（必填）：操作类型，hash=哈希计算，compress=压缩，decompress=解压

    - data（必填）：待处理数据（文本或 Base64 编码的文件内容）

    - algorithm（可选）：哈希算法（md5、sha1、sha256），仅 type=hash 时有效

    - format（可选）：压缩格式（zip、gzip），仅 type=compress 时有效

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"type": "hash",
"algorithm": "md5",
"originalData": "123456",
"result": "e10adc3949ba59abbe56e057f20f883e"
}
}

15. 身体健康分析

- 请求 URL：/v2/health-analysis

- 请求方法：GET

- 请求参数：

    - height（必填）：身高（cm）

    - weight（必填）：体重（kg）

    - age（必填）：年龄

    - gender（必填）：性别（male=男，female=女）

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"baseInfo": {
"height": 175,
"weight": 65,
"age": 25,
"gender": "male"
},
"analysis": {
"bmi": 21.22,
"bmiLevel": "正常",
"idealWeight": 68.0,
"bodyFatRate": "15%-18%",
"threeCircles": {
"chest": 90,
"waist": 75,
"hip": 95
}
},
"suggestion": "你的身体指标基本正常，建议保持规律作息和适度运动..."
}
}

16. 密码生成器

- 请求 URL：/v2/password/generate

- 请求方法：GET

- 请求参数：

    - length（可选）：密码长度，默认 12（8-32 位）

    - complexity（可选）：复杂度，1=纯数字，2=字母+数字，3=字母+数字+符号，默认 3

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"password": "xY9$kP3!zQ7*",
"length": 12,
"complexity": 3,
"strength": "强"
}
}

17. 密码强度检测

- 请求 URL：/v2/password/check

- 请求方法：GET

- 请求参数：

    - password（必填）：待检测密码

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"password": "xY9$kP3!zQ7*",
"strength": "强",
"score": 95,
"suggestion": "密码强度优秀，继续保持！"
}
}

18. 随机颜色/颜色转换

- 请求 URL：/v2/color

- 请求方法：GET

- 请求参数：

    - type（可选）：操作类型，random=随机颜色，convert=颜色转换，默认 random

    - color（可选）：待转换颜色值（如 #ffffff、rgb(255,255,255)），仅 type=convert 时有效

    - format（可选）：目标格式（hex、rgb、hsl），仅 type=convert 时有效

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"type": "random",
"hex": "#3498db",
"rgb": "rgb(52, 152, 219)",
"hsl": "hsl(207, 70%, 53%)",
"name": "蓝色"
}
}

19. 配色方案/色彩搭配

- 请求 URL：/v2/color/scheme

- 请求方法：GET

- 请求参数：

    - baseColor（可选）：基础颜色（hex 格式），默认随机

    - style（可选）：配色风格（monochrome=单色，analogous=邻近色，complementary=互补色），默认 analogous

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"baseColor": "#3498db",
"style": "analogous",
"scheme": [
{
"hex": "#3498db",
"rgb": "rgb(52, 152, 219)",
"role": "主色"
},
{
"hex": "#2980b9",
"rgb": "rgb(41, 128, 185)",
"role": "辅助色1"
},
{
"hex": "#3498db",
"rgb": "rgb(52, 152, 219)",
"role": "辅助色2"
}
]
}
}

20. 农历信息（开发中）

- 请求 URL：/v2/lunar

- 请求方法：GET

- 请求参数：

    - date（可选）：公历日期（YYYY-MM-DD），默认当前日期

- 返回格式：

{
"code": 200,
"msg": "success（开发中，部分功能可能不稳定）",
"data": {
"solarDate": "2024-01-01",
"lunarDate": "癸卯年冬月二十",
"lunarYear": "癸卯年",
"lunarMonth": "冬月",
"lunarDay": "二十",
"zodiac": "兔",
"term": "冬至后"
}
}

三、热门榜单类

1. 抖音热搜

- 请求 URL：/v2/hot/douyin

- 请求方法：GET

- 请求参数：无

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"updateTime": "2024-01-01 15:00:00",
"list": [
{
"rank": 1,
"title": "xxx事件",
"hotValue": 12345678,
"url": "https://v.douyin.com/xxx/",
"tag": "热"
}
],
"total": 50
}
}

2. 小红书热点

- 请求 URL：/v2/hot/xiaohongshu

- 请求方法：GET

- 请求参数：无

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"updateTime": "2024-01-01 15:00:00",
"list": [
{
"rank": 1,
"title": "xxx推荐",
"hotValue": "100w+",
"url": "https://xhslink.com/xxx",
"cover": "https://xhsstatic.com/xxx.jpg"
}
],
"total": 30
}
}

3. 哔哩哔哩热搜

- 请求 URL：/v2/hot/bilibili

- 请求方法：GET

- 请求参数：无

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"updateTime": "2024-01-01 15:00:00",
"list": [
{
"rank": 1,
"title": "xxx视频",
"hotValue": 9876543,
"url": "https://www.bilibili.com/video/xxx/",
"tag": "新"
}
],
"total": 50
}
}

4. 夸克热点

- 请求 URL：/v2/hot/quark

- 请求方法：GET

- 请求参数：无

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"updateTime": "2024-01-01 15:00:00",
"source": "123.quark.cn",
"list": [
{
"rank": 1,
"title": "xxx新闻",
"hotValue": "50w+",
"url": "https://123.quark.cn/xxx"
}
],
"total": 40
}
}

5. 微博热搜

- 请求 URL：/v2/hot/weibo

- 请求方法：GET

- 请求参数：无

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"updateTime": "2024-01-01 15:00:00",
"list": [
{
"rank": 1,
"title": "xxx话题",
"hotValue": "1.2亿",
"url": "https://weibo.com/xxx",
"tag": "爆"
}
],
"total": 50
}
}

6. 百度实时热搜

- 请求 URL：/v2/hot/baidu

- 请求方法：GET

- 请求参数：无

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"updateTime": "2024-01-01 15:00:00",
"list": [
{
"rank": 1,
"title": "xxx事件",
"hotValue": "896万",
"url": "https://www.baidu.com/s?wd=xxx"
}
],
"total": 50
}
}

7. 百度电视剧榜

- 请求 URL：/v2/hot/baidu-tv

- 请求方法：GET

- 请求参数：无

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"updateTime": "2024-01-01 15:00:00",
"list": [
{
"rank": 1,
"title": "xxx电视剧",
"score": 8.9,
"url": "https://www.baidu.com/s?wd=xxx",
"cover": "https://baidu.com/img/xxx.jpg"
}
],
"total": 20
}
}

8. 百度贴吧话题榜

- 请求 URL：/v2/hot/baidu-tieba

- 请求方法：GET

- 请求参数：无

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"updateTime": "2024-01-01 15:00:00",
"list": [
{
"rank": 1,
"title": "xxx话题",
"discussCount": 12345,
"url": "https://tieba.baidu.com/f?kw=xxx",
"forumName": "xxx吧"
}
],
"total": 30
}
}

9. 头条热搜榜

- 请求 URL：/v2/hot/toutiao

- 请求方法：GET

- 请求参数：无

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"updateTime": "2024-01-01 15:00:00",
"list": [
{
"rank": 1,
"title": "xxx新闻",
"hotValue": "13579246",
"url": "https://www.toutiao.com/a/xxx/"
}
],
"total": 50
}
}

10. 知乎话题榜

- 请求 URL：/v2/hot/zhihu

- 请求方法：GET

- 请求参数：无

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"updateTime": "2024-01-01 15:00:00",
"list": [
{
"rank": 1,
"title": "如何评价xxx？",
"followCount": 87654,
"answerCount": 1234,
"url": "https://www.zhihu.com/question/xxx"
}
],
"total": 20
}
}

11. 懂车帝热搜

- 请求 URL：/v2/hot/dongchedi

- 请求方法：GET

- 请求参数：无

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"updateTime": "2024-01-01 15:00:00",
"list": [
{
"rank": 1,
"title": "xxx车型上市",
"hotValue": "345678",
"url": "https://www.dongchedi.com/xxx",
"cover": "https://dongchedi.com/img/xxx.jpg"
}
],
"total": 20
}
}

12. 网易云榜单列表

- 请求 URL：/v2/hot/netease-cloud/list

- 请求方法：GET

- 请求参数：无

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"list": [
{
"id": "3778678",
"name": "热歌榜",
"url": "https://music.163.com/discover/toplist?id=3778678",
"cover": "https://p1.music.126.net/xxx.jpg"
},
{
"id": "3779629",
"name": "新歌榜",
"url": "https://music.163.com/discover/toplist?id=3779629",
"cover": "https://p1.music.126.net/xxx.jpg"
}
],
"total": 10
}
}

13. 网易云榜单详情

- 请求 URL：/v2/hot/netease-cloud/detail

- 请求方法：GET

- 请求参数：

    - id（必填）：榜单 ID（从榜单列表接口获取）

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"id": "3778678",
"name": "热歌榜",
"cover": "https://p1.music.126.net/xxx.jpg",
"updateTime": "2024-01-01",
"list": [
{
"rank": 1,
"songName": "xxx歌曲",
"singer": "xxx歌手",
"album": "xxx专辑",
"playCount": "1.2亿",
"url": "https://music.163.com/song?id=xxx"
}
],
"total": 100
}
}

14. Hacker News 热帖

- 请求 URL：/v2/hot/hacker-news

- 请求方法：GET

- 请求参数：无

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"updateTime": "2024-01-01 15:00:00",
"list": [
{
"rank": 1,
"title": "xxx文章",
"url": "https://news.ycombinator.com/item?id=xxx",
"score": 1234,
"commentCount": 567
}
],
"total": 30
}
}

15. 猫眼全球票房总榜

- 请求 URL：/v2/hot/maoyan/global-boxoffice

- 请求方法：GET

- 请求参数：无

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"updateTime": "2024-01-01",
"list": [
{
"rank": 1,
"movieName": "xxx电影",
"boxOffice": "29.8亿美元",
"region": "全球",
"releaseDate": "2023-12-01",
"cover": "https://p0.meituan.net/xxx.jpg"
}
],
"total": 20
}
}

16. 猫眼电影实时票房

- 请求 URL：/v2/hot/maoyan/realtime-boxoffice

- 请求方法：GET

- 请求参数：无

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"updateTime": "2024-01-01 15:00:00",
"list": [
{
"rank": 1,
"movieName": "xxx电影",
"boxOffice": "1.2亿",
"rate": "+23%",
"cover": "https://p0.meituan.net/xxx.jpg"
}
],
"total": 10
}
}

17. 猫眼电视收视排行

- 请求 URL：/v2/hot/maoyan/tv-rating

- 请求方法：GET

- 请求参数：无

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"updateTime": "2024-01-01",
"list": [
{
"rank": 1,
"tvName": "xxx电视剧",
"rating": 1.8,
"platform": "湖南卫视",
"cover": "https://p0.meituan.net/xxx.jpg"
}
],
"total": 10
}
}

18. 猫眼网剧实时热度

- 请求 URL：/v2/hot/maoyan/web-drama

- 请求方法：GET

- 请求参数：无

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"updateTime": "2024-01-01 15:00:00",
"list": [
{
"rank": 1,
"dramaName": "xxx网剧",
"heat": 8965,
"platform": "爱奇艺",
"cover": "https://p0.meituan.net/xxx.jpg"
}
],
"total": 10
}
}

四、消遣娱乐类

1. 随机唱歌音频

- 请求 URL：/v2/entertainment/random-song

- 请求方法：GET

- 请求参数：无

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"songName": "xxx歌曲",
"singer": "xxx歌手",
"audioUrl": "https://60s-api.viki.moe/xxx.mp3",
"duration": "3:45"
}
}

2. 随机一言

- 请求 URL：/v2/entertainment/random-quote

- 请求方法：GET

- 请求参数：无

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"content": "人生如逆旅，我亦是行人。",
"author": "苏轼",
"source": "临江仙·送钱穆父"
}
}

3. 随机运势

- 请求 URL：/v2/entertainment/random-fortune

- 请求方法：GET

- 请求参数：

    - sign（可选）：星座（aries=白羊座，taurus=金牛座...），默认随机

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"sign": "白羊座",
"date": "2024-01-01",
"overall": "大吉",
"love": "中吉",
"career": "大吉",
"wealth": "吉",
"suggestion": "今日适合主动出击，事业上有意外收获..."
}
}

4. 随机 JS 趣味题

- 请求 URL：/v2/entertainment/random-js-question

- 请求方法：GET

- 请求参数：无

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"question": "以下代码的输出结果是什么？\nconsole.log(0.1 + 0.2 === 0.3);",
"answer": "false",
"explanation": "由于浮点数精度问题，0.1 + 0.2 的结果是 0.30000000000000004，不等于 0.3..."
}
}

5. 随机搞笑段子

- 请求 URL：/v2/entertainment/random-joke

- 请求方法：GET

- 请求参数：无

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"content": "医生问病人是怎么骨折的，病人说：我觉得鞋里有沙子，就扶着电线杆抖鞋，有个路过的二货以为我触电了，抄起木棍就把我打骨折了..."
}
}

6. 随机发病文学

- 请求 URL：/v2/entertainment/random-sick-literature

- 请求方法：GET

- 请求参数：无

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"content": "我躺在床上，看着窗外的月亮，突然就emo了...原来成年人的世界，连哭都要选时间..."
}
}

7. 随机答案之书

- 请求 URL：/v2/entertainment/random-answer-book

- 请求方法：GET

- 请求参数：无

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"question": "我该不该辞职？",
"answer": "时机尚未成熟，再等等。"
}
}

8. 随机 KFC 文案

- 请求 URL：/v2/entertainment/random-kfc-copy

- 请求方法：GET

- 请求参数：无

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"content": "今日份快乐是KFC给的！香酥脆皮炸鸡配上冰可乐，一口下去，烦恼全消失～"
}
}

9. 随机冷笑话

- 请求 URL：/v2/entertainment/random-cold-joke

- 请求方法：GET

- 请求参数：无

- 返回格式：

{
"code": 200,
"msg": "success",
"data": {
"content": "为什么数学书总是很忧郁？因为它有太多的问题。"
}
}

10. 随机化合物（失效）

- 请求 URL：/v2/entertainment/random-compound

- 请求方法：GET

- 请求参数：无

- 返回格式：

{
"code": 503,
"msg": "接口已失效",
"data": {}
}

通用说明

1. 所有 API 基础域名：https://60s-api.viki.moe（具体以公开实例列表为准）

2. 响应状态码：

- 200：请求成功

- 400：参数错误

- 404：接口不存在

- 500：服务器错误

- 503：接口失效或维护中

3. 所有 GET 请求参数均通过 URL 拼接传递，POST 请求参数通过 Form Data 传递

4. 返回格式统一为 JSON，data 字段为业务数据，msg 字段为状态描述

5. 部分接口数据来源于第三方平台，若出现数据异常请参考第三方官方信息

6. 建议合理控制请求频率，避免过度调用导致 IP 被限制
