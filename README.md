# 经济周期顶底

经济周期可视化研究界面，集中展示周期状态、历史时间线、指标、转折点和事件研究。

## 当前状态

当前默认使用演示数据，页面显示 `DEMO DATA`。演示数据来自 `src/mock/`，不代表真实市场判断或经验证的预测成绩。
代码包含生产数据接口适配及校验；本仓库不提供生产后端或正式数据集。生产模式请求失败时不会替换为演示数据。

## 运行

需要 Python 3；使用 npm 命令时需要 Node.js。

```sh
npm start
```

打开 http://localhost:4173 。也可直接执行 `python3 -m http.server 4173`。

## 测试

回测脚本的自测依赖 Python 第三方库，请先安装：

```sh
python3 -m pip install -r research/requirements.txt
npm test
```

测试覆盖数据校验、演示与生产模式隔离、模块状态和 URL 状态。

## 历史研究材料

`research/` 保存候选指标、回测脚本及历史研究输出。历史研究输出与页面演示数据分开，不作为当前实时判断或收益承诺。复算需要先安装 `research/requirements.txt`，并具备可访问的数据源。
