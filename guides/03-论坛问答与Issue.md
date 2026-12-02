# 03 论坛问答与 Issue（图形方向）

> 开发者联盟的「回答」由官方运营与社区开发者混合产出：机制类描述可信度较高，具体阈值建议实测。
> OpenHarmony Issue/PR 是系统侧的一手材料，适合判断「是不是系统问题」。

## 一、渲染管线与帧率机制

### 1. ArkUI 声明式渲染管线：从状态变更到 GPU 提交经过哪些阶段
- 链接：https://developer.huawei.com/consumer/cn/forum/topic/0207228930684091569
- 要点：
  - 分应用侧与 RS 侧两大阶段，以 VSync 为节拍。
  - RS 侧在 RenderThread 执行，与应用主线程并行；因此主线程空闲不代表没在绘制。
  - 这解释了为什么「UI 线程不卡」的页面也可能持续耗电。
- 用途：和开发争论「到底谁在画」时的一手依据。

### 2. animateTo 动画声明高刷后依旧锁 60 帧，120Hz 机型跑不满
- 链接：https://developer.huawei.com/consumer/cn/forum/topic/0203230836079137571
- 要点（回答给出的排查方向）：
  1. 系统会收集应用请求帧率，结合屏幕档位、LTPO 策略、功耗状态统一决策，实际帧率受系统能力限制；
  2. 省电模式、低电量、发热降频会主动压低刷新率，此时应用怎么声明都跑不满；
  3. 还要检查动画本身的渲染负载是否超预算。
- 用途：先排除「系统降频」，再怀疑代码。

### 3. 动态锁屏主题 / AOD 小动画，如何在超级省电、不同刷新率下不触发限流
- 链接：https://developer.huawei.com/consumer/cn/forum/topic/0203231013285201762
- 要点：
  - 用 displaySync 驱动逐帧绘制，按电源模式切档；
  - 超级省电：expected 1 / min 0 / max 10；
  - 组件不可见立即停，空刷帧是触发功耗管控的常见根因。
- 用途：AOD/表盘/常亮类场景的模板。

## 二、绘制与合成

### 4. 通知中心富文本卡片背景模糊，如何按通知数量/FPS/GPU 负载动态降采样
- 链接：https://developer.huawei.com/consumer/cn/forum/topic/0207227618260119167
- 要点：
  - 用 Realtime Monitor / Frame 看实时帧率、GPU 使用率、RS/App 帧耗时；
  - 按通知数量分级降采样，并让系统自适应兜底；
  - 先分清是系统模板通知还是应用内自绘卡片——前者不能随意改 ArkUI。
- 用途：模糊背景类页面的动态降级思路。

### 5. 长列表如何结合 List + Repeat + @Reusable 避免滑动丢帧
- 链接：https://developer.huawei.com/consumer/cn/forum/topic/0202218914683908020
- 要点：
  - 复用池优先复用节点；cacheCount 控制可视区外预加载；
  - 建议 cachedCount ≈ 一屏条目数的一半（n/2），并结合 Profiler 调整。
- 用途：列表滑动发热/掉帧的第一站。

### 6. List 组件大数据量渲染如何做性能优化
- 链接：https://developer.huawei.com/consumer/cn/forum/topic/0201221930732238274
- 要点：
  - 不建议 ForEach 一次性构建大列表，改 List + LazyForEach（或 Repeat 虚拟滚动）；
  - 动态预加载 minCount 约一屏条目数一半，maxCount 约为其两倍；
  - 图片用接近显示尺寸的缩略图，复用时重置状态。
- 用途：和 5 一起看，形成列表优化清单。

### 7. 沉浸光感带来的帧率/发热/内存，如何监控并设降级阈值
- 链接：https://developer.huawei.com/consumer/cn/forum/topic/0207230461042940301
- 要点：用 Profiler/HiSmartPerf 采集后写死阈值，而不是运行时调用 hidebug 动态判断；结合 thermal 监听做降级。
- 用途：高视效（光感、模糊、粒子）场景的降级策略。

## 三、系统侧：OpenHarmony 图形栈 Issue / PR

| 条目 | 说明了什么 | 链接 |
| --- | --- | --- |
| graphic_2d #25990 FindScreenId 存在不必要的功耗负载 | 系统调用层面的无谓开销，PR 直接删除该调用 | https://atomgit.com/openharmony/graphic_graphic_2d/issues/25990 |
| PR !22400 功耗兜底方案失效问题修复 | 系统有「功耗兜底」策略，失效会导致异常耗电 | https://gitee.com/openharmony/graphic_graphic_2d/pulls/22400 |
| PR !25239 修复腾讯视频功耗劣化 | 视频类应用的真实功耗回归，定位在图形栈 | https://gitee.com/openharmony/graphic_graphic_2d/pulls/25239 |
| Issue ICVBHH 东湖图层走 GPU 导致其他图层全走 GPU | 合成策略的「连坐」：一个图层退化，整屏合成退化 | https://gitee.com/openharmony/graphic_graphic_2d/issues/ICVBHH |
| K1 平台 OpenHarmony 功耗调试 | GPU 100ms 无渲染任务自动关电；render_service 常驻 | https://www.spacemit.com/community/document/info?lang=zh&nodepath=software/SDK/openharmony/technical_topics/power_debug/1_K1_OH_power_debug.md |

**怎么用这些 Issue**：
- 当出现「应用没改、某系统版本突然耗电」时，先在这些仓库搜机型/场景关键词（如「功耗」「power」「GPU」「视频」）。
- PR 描述里的复现条件，往往就是官方认可的判定标准。

## 四、用户侧讨论（D 级，只反映现象）

### 8. 荣耀 GT 高斯模糊问题 / 高斯模糊耗电讨论
- 链接：https://club.honor.com/cn/thread-29673257-1-1.html
- 现象：系统级高斯模糊因功耗与性能压力没有大范围铺开；用户反馈「模糊上了耗电就多了」。
- 价值：佐证「模糊 = 高功耗视效」的行业共识，不是鸿蒙独有。
- 注意：用户论坛，无测试数据。

### 9. 鸿蒙 6.1 升级后耗电快（用户讨论）
- 链接：https://developer.huawei.com/consumer/cn/forum/topic/0204213943149676077
- 现象：升级后 1–2 天耗电偏高，常见解释是后台编译重建，建议观察后再判断。
- 价值：区分「系统升级短期现象」与「应用图形问题」，避免误报。

## 五、提问前的自检（来自论坛高频「无效提问」）

1. 有没有说明是「前台可见时耗电」还是「退后台耗电」？（两者排查路径完全不同）
2. 有没有给出机型、系统版本、应用版本？
3. 有没有量化数据（电流、% / 小时、帧率、温度）？
4. 有没有 trace/Profiler 截图或 Node skip 日志？
5. 有没有对比基线（同页面旧版本、竞品、60Hz vs 120Hz）？

> 这五条就是 05 文件 Issue 模板的由来。
