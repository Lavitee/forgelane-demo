# ForgeLane • Interactive sourcing demo

[Open the demo](https://lavitee.github.io/forgelane-demo/) · [工厂工作台](https://lavitee.github.io/forgelane-demo/workspace.html?view=factory) · [三家回标比价](https://lavitee.github.io/forgelane-demo/workspace.html?view=compare)

This is a fictional product design walkthrough for US renovation buyers and Chinese manufacturers. No signup, backend, payments or actual trading. Use sample data only. All prices, companies and transactions are illustrative. The demo stores changes in this browser tab where supported. Closing it ends the session. Sample exchanges are visible by switching roles in the same tab.

## 两分钟试用

1. 在「场景选材」点房间里的加号，查看材料规格，点 **Try RFQ · 询价**。
2. 勾选一家或多家示例工厂，发起模拟询价。点 **Factory view** 进入对应工厂，填写报价，再点「买家比价」。
3. 点「回标比价」打开预置案例。38 件橱柜的三份报价中，有一家规格不符且起订量为 50 件。两份可比报价的货值相差 377.34 美元。示例按出厂价计算。
4. 点「对话」发一条样例消息，切换角色回复。点「工厂端」试着发布示例商品。
5. 回到首页，使用 **Floor plan** 或 **Room photo** 查看图纸和照片分析。浏览器在本机处理图片，结果仅供人工复核。

公开演示仅用于体验。账号、企业、项目及价格均为虚构。不同访客之间不会共享消息、报价、图片或订单。请勿填写真实商业资料。

## Local preview

Open `index.html` after extracting the archive for a basic offline tour. To use the drawing and photo analysis tools, use the hosted demo or run `python3 -m http.server 8080 --bind 127.0.0.1` in this directory and open [localhost](http://127.0.0.1:8080/).

Third-party acknowledgements and license files are in [engine](engine/credits.txt) and [assets](assets/lucide-license.txt).

## 图片预览

在商品卡片左上角或房间右上角点全屏图标。轻点画面切换放大，双指缩放或拖动查看细节，恢复 100% 后可左右滑动切换图片。桌面端支持滚轮、方向键和 Esc。

商品大图优先使用无损源文件。在支持 WebAssembly 的在线浏览器中，HD 模式会在设备上生成两倍分辨率的预览。点击「HD · 增强」可对照原图。图像仅为设计示意，实际用料、颜色及尺寸应以样品和规格为准。

## Language and image quality

[中文入口](https://lavitee.github.io/forgelane-demo/?lang=zh&v=9) · [English](https://lavitee.github.io/forgelane-demo/?lang=en&v=9)

Use the top language button to change the interface without losing the current form. New visitors start in simplified Chinese. An explicit language link overrides the saved language. Prices are in USD, and dimensions retain their stated units. Original file excerpts, custom messages and notes stay in their source language.

The viewer progressively loads lossless source images and uses on-device 2× enhancement for lower-resolution images in supported browsers. Reduced-data mode skips background enhancements. AI preview details are illustrative. Use the original and verify specifications before selecting materials.
