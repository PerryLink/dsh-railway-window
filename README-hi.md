# dsh-railway-window

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC डिफ़ॉल्ट मोड के लिए अनुकूलित) · Node `^24.22.3 || >=26.13.1` · पूर्णतः ऑफ़लाइन स्थानीय केवल-पठन प्लगइन
<!-- /automd:compat -->

## अवलोकन

`dsh-railway-window` DeepSeek Harness (DSH) के लिए रेलवे निर्माण रखरखाव-विंडो लेजर का ऑफ़लाइन ऑडिट प्लगइन है। यह दैनिक हेडर और प्रत्येक विंडो पंक्ति (JSON / YAML) पढ़ता है और 7 नियमों से कार्य विवरण या परमिट ID, प्रारंभ/समाप्ति क्रम, अवधि अंकगणित, स्वीकृत बनाम आवेदित अवधि, विंडो श्रेणी, अद्वितीय विंडो संख्या और हेडर मेटाडेटा की जांच करता है।

![dsh-railway-window टूल कार्ड](docs/assets/dsh-railway-window-tool-card-2026-12-13.png)

## त्वरित शुरुआत

1. DeepSeek Harness में प्लगइन इंस्टॉल और सक्षम करें:

```bash
dsh plugin --profile <name> add dsh-railway-window
```

2. अंतर्निहित नमूना (`samples/quickstart/input/RW-001-unsafe.json`) चलाएं:

```bash
node samples/quickstart/run.mjs
```

अपेक्षित आउटपुट: `railway_window: 1 issue(s) — error 0, warn 1, info 0` और `skipped: 1`।

![त्वरित शुरुआत स्क्रीनशॉट](docs/assets/quickstart.png)

## मुख्य क्षमताएं

- **कार्य क्षेत्र व समय क्रम (`RW-001`, `RW-002`)**: प्रत्येक पंक्ति में `workContent` या `permitNo` और सही प्रारंभ/समाप्ति समय क्रम सुनिश्चित करता है।
- **अवधि अंकगणित व स्वीकृति सीमा (`RW-003`, `RW-004`)**: दिन-आधारित अवधि अंतर (`tolerance: 0.01` दिन) और स्वीकृत अवधि <= आवेदित अवधि जांचता है।
- **श्रेणी, अद्वितीयता व हेडर (`RW-005`, `RW-006`, `RW-007`)**: कस्टम विंडो श्रेणी, अद्वितीय `windowNo` तथा हेडर तिथि व रेलवे ब्यूरो की जांच करता है।
- **स्पष्ट लोकेटर व स्किप पारदर्शिता**: प्रत्येक निष्कर्ष में पंक्ति, मूल कॉलम, `found`/`expected`/`fix` दिखता है और अकॉन्फ़िगर नियम `skipped` में जाते हैं।

## यह कैसे काम करता है

प्लगइन स्थानीय JSON/YAML लेजर को फ़ेल-क्लोज़्ड तरीके से पढ़ता है, `rules/railway-window.yaml` या कस्टम नियम सेट पर वॉल-क्लॉक अंकगणित से 7 नियम चलाता है और DSH टूल कार्ड में रिपोर्ट देता है।

![dsh-railway-window कार्यप्रवाह](docs/assets/dsh-railway-window-flow-v5-light.svg)

## कमांड, टूल और UI

| टूल नाम | मुख्य इनपुट | आउटपुट सारांश |
| --- | --- | --- |
| `railway_window` | `file` या `material` (एक आवश्यक), वैकल्पिक `rulesFile`, `only` | `issueCount`, गंभीरता गणना (`error`/`warn`/`info`), लोकेटर और `skipped` सूची |

पूरा संदर्भ [docs/configuration.md](docs/configuration.md) में देखें।

## कॉन्फ़िगरेशन

मुख्य जांच सीधे चलती है। कस्टम श्रेणी (`RW-005`) या नियम नियंत्रण के लिए `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` या `timeoutMs` (डिफ़ॉल्ट `120000` ms) सेट करें। देखें [docs/configuration.md](docs/configuration.md)।

```yaml
dsh-railway-window:
  disabledRules:
    - RW-003
  skipNotes: मिनट-आधारित लेजर हेतु दिन-आधारित अवधि जांच छोड़ी गई
```

## सुरक्षा सीमाएं, अनुमतियां और ज्ञात सीमाएं

- **ऑफ़लाइन व केवल-पठन**: `network: false`, `writes: []`, `external: []`—कोई डिस्पैच कनेक्शन, अपलोड या फ़ाइल बदलाव नहीं।
- **इकाई व मध्यरात्रि सीमा**: `RW-003` दिन में गणना करता है; `RW-002` बिना तिथि वाले `23:30` से `01:30` का मध्यरात्रि रोलओवर अनुमान नहीं लगाता।
- **वॉल-क्लॉक अंकगणित**: सभी समय तुलना बिना टाइमज़ोन रूपांतरण के वॉल-क्लॉक पर होती है।
- **सुरक्षा नीति**: [SECURITY.md](SECURITY.md) देखें।

## संगतता

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC डिफ़ॉल्ट मोड)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **पैकेज मैनेजर**: `pnpm@11.28.5`
- **प्लेटफ़ॉर्म**: Windows, macOS, Linux (शुद्ध ESM, शून्य रनटाइम निर्भरता)

## विस्तार और उन्नत उपयोग

- **ब्यूरो-विशिष्ट श्रेणियां**: `rules/railway-window.yaml` कॉपी कर `RW-005` `values` भरें और `rulesFile` से लोड करें।
- **विस्तारित हेडर जांच**: `RW-007` `fields` में `skylightPlanNo` जोड़ें।
- **समस्या निवारण**: [TROUBLESHOOTING.md](TROUBLESHOOTING.md) देखें।

## अक्सर पूछे जाने वाले प्रश्न

**`23:30` से `01:30` पर उलटे समय की चेतावनी क्यों आती है?**
`RW-002` बिना तिथि वाले समय जोड़ों में मध्यरात्रि पार होना नहीं मानता; पूरी तिथि लिखें या नियम अक्षम करें।

**`RW-005` हमेशा `skipped` क्यों रहता है?**
अलग-अलग ब्यूरो की श्रेणियां भिन्न होती हैं, इसलिए गलत अलर्ट से बचने को `values` खाली रखा गया है।

**क्या खाली `issues` सूची पूर्ण अनुपालन सिद्ध करती है?**
नहीं। `skipped` सूची भी जांचें और मानव डिस्पैच व सुरक्षा समीक्षा पूरी करें।

## पारिस्थितिकी तंत्र और अंतर-संचालनीयता

PerryLink DeepSeek Harness प्लगइन परिवार का हिस्सा है और `dsh-site-log-check`, `dsh-safety-brief-check` तथा `dsh-hidden-risk-map` के साथ काम करता है। पूरी सूची [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

```bash
pnpm install
pnpm run build
pnpm run check
```

परिवर्तन लॉग [CHANGELOG.md](CHANGELOG.md) और लाइसेंस [Apache-2.0](LICENSE) में देखें।
