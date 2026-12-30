# ForgeLane • Interactive sourcing demo

[Open the demo](https://lavitee.github.io/forgelane-demo/) · [工厂工作台](https://lavitee.github.io/forgelane-demo/workspace.html?view=factory) · [三家回标比价](https://lavitee.github.io/forgelane-demo/workspace.html?view=compare)

This is a fictional product design walkthrough for US renovation buyers and Chinese manufacturers. No signup, payments or actual trading. The optional two-device trial uses a public test relay. Use sample data only. All prices, companies and transactions are illustrative. The single-device demo stores changes in this browser tab where supported. Closing it ends the session. Sample exchanges are visible by switching roles in the same tab.

## 两分钟试用

1. 在商城搜索商品编号，或点「按空间选购」后选择房间里的加号。打开商品，调整采购量查看预计货值，点「立即询价」。
2. 商品询价会显示符合该品类的示例工厂。勾选一家或多家，发起模拟询价。点 **Factory view** 进入对应工厂，填写报价，再点「买家比价」。
3. 点「回标比价」打开预置案例。38 件橱柜的三份报价中，有一家规格不符且起订量为 50 件。两份可比报价的货值相差 377.34 美元。示例按出厂价计算。
4. 点「对话」发一条样例消息，切换角色回复。点「工厂端」试着发布示例商品。
5. 在商城点「识图选材」上传图纸，或在[按空间选购](https://lavitee.github.io/forgelane-demo/index.html?demo=studio&lang=zh&v=16)页面选择图纸或房间示例。浏览器在本机处理，结果需要人工复核。
6. 在完整目录里点「筛选」，填写单款起订货值上限或按起订货值排序。起订货值按单价乘以起订量计算，未计运费和关税。

公开演示仅用于体验。账号、企业、项目及价格均为虚构。单机演示中的访客之间不会共享消息、报价、图片或订单。请勿填写真实商业资料。

## 双人实时测试

[创建双人房间](https://lavitee.github.io/forgelane-demo/live.html?lang=zh&v=16) · [Create a live trial](https://lavitee.github.io/forgelane-demo/live.html?lang=en&v=16)

1. 买家点「创建房间并邀请工厂」，将「复制工厂邀请链接」得到的完整地址单独发给一个合作伙伴。请勿直接转发买家页面。在设置里保存本人入口。
2. 工厂用邀请打开中文界面。若微信未保留链接片段，请复制完整链接到系统浏览器，或从创建页的「已有邀请链接」粘贴。看到「双方在线」就能双向聊天。
3. 买家点「发询价」。工厂选择「填写回标」，填报美元出厂价、起订量、生产周期和规格符合情况。双方可以看原文、核实总价、对照多次报价。这是单个买家与单个工厂的试用房间，和原来的单机演示数据相互独立。
4. 请让两台设备同时在线。在手机上重新打开同一个入口即可尝试同步。若主线路不通，双方在设置中同时切换为 HiveMQ。已送达表示另一端确认收到了该记录，不能据此判定对方已读。

Use fictional data only. This is a temporary test without identity verification, revocation, production service guarantees or permanent cloud history. Whoever has a link can use the corresponding role. Keep both links private and create a fresh room if shared unintentionally. The creator's browser retains an encrypted copy of the factory invitation. Both browsers store encrypted events locally, up to 120 total per room. Clearing device storage may lose history. Delivery and replays require the original devices to overlap online. Avoid opening the same role in multiple tabs.

Messages are encrypted with AES-GCM and signed per role with ECDSA via the Web Crypto API. The app uses one public MQTT test relay at a time over WSS. Topic IDs, connection information, payload sizes and timing may be visible externally. No business content, password, key or personal data should be entered for testing. The invitation fragment is an access credential. Messaging apps and other software handling the link may see it. See [EMQX](https://www.emqx.com/en/mqtt/public-mqtt5-broker), [HiveMQ](https://www.hivemq.com/mqtt/public-mqtt-broker/) and [third-party notices](engine/room/README.md).

## 双语对话

[工厂端中文](https://lavitee.github.io/forgelane-demo/workspace.html?view=chat&as=factory&lang=zh&v=16) · [Buyer in English](https://lavitee.github.io/forgelane-demo/workspace.html?view=chat&lang=en&v=16) · [跟随设备](https://lavitee.github.io/forgelane-demo/workspace.html?view=chat&read=device&v=16)

在同一标签页发送一句话，再点右上角切换买家或工厂，即可体验收件人视角。点消息下方的「查看原文」核对用词。打开聊天顶部的翻译菜单，可以更改收到消息时显示的语言、修正对方语言，或只看原文。中英文界面可独立切换。模拟对话不在设备之间同步。

示例对话和快捷语有内置双语文本。自由输入的消息使用浏览器本地机器翻译。首次需要时，英文和简体中文每个方向约下载 37–39 MB 的语言包，另有约 5 MB 的运行引擎。其他语种按需从 Mozilla 下载，部分组合经英语中转。模型、网络及设备支持会影响可用性。无法翻译时保留原文。机器翻译可能出错，尤其是型号、金额、单位及承诺条款，请务必核对原文。

See [translation resources and licensing](engine/language/README.md). Automatic translation requires HTTPS or localhost in a compatible browser.

## Local preview

Open `index.html` after extracting the archive for a basic offline tour. To use the drawing and photo analysis tools, use the hosted demo or run `python3 -m http.server 8080 --bind 127.0.0.1` in this directory and open [localhost](http://127.0.0.1:8080/).

Third-party acknowledgements and license files are in [engine](engine/credits.txt) and [assets](assets/lucide-license.txt).

## 图片预览

在商品卡片左上角或房间右上角点全屏图标。轻点画面切换放大，双指缩放或拖动查看细节，恢复 100% 后可左右滑动切换图片。桌面端支持滚轮、方向键和 Esc。

目录中的 445 个规格对应 245 款外观。每款都有四张图，依次是场景图、商品图、侧视图和俯视图。列表使用 600 × 600 的 WebP 预览图。场景图为 AI 生成后增强至 1200 × 1200 的使用或陈列示意。三个不同机位的 3D 渲染图分别为 2880 × 2880、2160 × 2160 和 2160 × 2160。场景、颜色与细节可能和模型有出入，不同规格共用同一组图片。请以工厂确认的图纸和样品为准。点开详情后可用「复制商品链接」直接分享指定规格，例如 [R400](https://lavitee.github.io/forgelane-demo/index.html?sku=R400&lang=zh&v=16)。此链接只包含规格编号、语言和版本，不含对话、询价或房间凭据。

## Language and image quality

[中文入口](https://lavitee.github.io/forgelane-demo/?lang=zh&v=16) · [English](https://lavitee.github.io/forgelane-demo/?lang=en&v=16)

Use the top language button to change the interface without losing the current form. New visitors start in simplified Chinese. An explicit language link overrides the saved language. Prices are in USD, and dimensions retain their stated units. Original file excerpts and notes stay in their source language. The chat retains the sender’s words and shows translations separately.

The 445 catalog specifications share 245 galleries by design. Each has a 1200 px AI-enhanced setting illustration, a 2880 px studio render and 2160 px side and overhead renders. Cards load 600 px previews. Full-resolution images are loaded on demand. Colors, shape and installation details are illustrative. Copy an item link from the detail view to share the selected specification. The images are illustrative. Confirm dimensions, materials and finish with the factory. The 12 smaller room scenes have precomputed 2× enhanced versions. The merchandising photography is AI-generated and is not a factory sample. The storefront uses the [Manrope typeface](assets/shop/manrope-OFL.txt) and [Lucide icons](assets/lucide-license.txt).
