/**
 * API 控制台（api-console 仓）的站点地址。
 *
 * 线上：`api.<主域最后两段>`（www.chat-keeper.com → api.chat-keeper.com），
 * 本地：hostname 是 IP（192.168.28.13），按域名规则会算出 `api.28.13` 这种废地址，
 * 所以显式指向 5184（端口约定见 .agents/skills/local-test-env）。
 *
 * 为什么单独一个文件：门户里多个入口要跳控制台（个人中心「API 控制台」、
 * 模型广场的迁移跳转），地址推导只能有一份，否则本地/线上必有一条走错。
 */
export function consoleBase() {
  const { protocol, hostname } = window.location
  const isIp = /^\d+\.\d+\.\d+\.\d+$/.test(hostname)
  if (isIp) return `${protocol}//${hostname}:5184`
  return `https://api.${hostname.split('.').slice(-2).join('.')}`
}

/** 模型广场（已迁到 api-console，D-097 第 8 条） */
export function consoleModelsUrl() {
  return `${consoleBase()}/models`
}
