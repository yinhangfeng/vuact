# 上游来源与许可

本目录是 **antd** 的 Vue 兼容层端口，由 vuact 的代码生成工具基于 antd 的公开构建产物
与本目录的组件配置生成，不是 antd 官方仓库。

- 上游包：`antd`
- 上游仓库：https://github.com/ant-design/ant-design
- 许可证：MIT，版权归 antd 作者所有，全文见同目录 [LICENSE](./LICENSE)
- 生成元数据：`.vuact-port/meta.json`，记录每个组件的来源路径与需要人工复核的导出项

上游升级后按元数据重新生成，不要手工修改 `src/components/` 下的生成产物。
