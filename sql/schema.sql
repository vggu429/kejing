-- =====================================================================
-- 刻镜新生 — 綦江版画非遗纹样数字溯源与共创平台
-- 数据库脚本（SQLite）
-- 说明：
--   1. 本项目使用 SQLite，无需独立安装数据库服务。
--   2. 后端首次启动时会自动执行 CREATE TABLE IF NOT EXISTS 建表，
--      本脚本用于在空库中手动初始化，或核对表结构。
--   3. wensu_users.db 为用户账号库（含演示账号）；
--      纹样指纹库不入库，由后端根目录的 wensu_lib.json 持久化。
-- =====================================================================

-- 用户账号表
CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,  -- 用户 ID，自增主键
    username      TEXT    UNIQUE NOT NULL,             -- 用户名（唯一）
    password_hash TEXT    NOT NULL,                    -- 密码 SHA-256 哈希
    salt          TEXT    NOT NULL,                    -- 密码盐值
    nickname      TEXT    NOT NULL,                     -- 昵称
    created_at    INTEGER NOT NULL                      -- 注册时间戳（秒）
);

-- SQLite 自增序列表（由数据库自动维护，无需手动插入数据）
-- sqlite_sequence(name, seq)

-- 校验命令（可选）：
--   sqlite3 wensu_users.db ".schema users"
--   sqlite3 wensu_users.db "SELECT id, username, nickname, created_at FROM users;"
