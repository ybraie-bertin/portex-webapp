const {
  DB_HOST = "127.0.0.1",
  DB_PORT = "3306",
  DB_USER = "root",
  DB_PASSWORD = "",
  DB_NAME = "",
  DB_CONN_LIMIT = "5",
  DB_ACQUIRE_TIMEOUT = "10000",
} = process.env;

export const CFG_DB_HOST = DB_HOST;
export const CFG_DB_PORT = DB_PORT;
export const CFG_DB_USER = DB_USER;
export const CFG_DB_PASSWORD = DB_PASSWORD;
export const CFG_DB_NAME = DB_NAME;
export const CFG_DB_CONN_LIMIT = DB_CONN_LIMIT;
export const CFG_DB_ACQUIRE_TIMEOUT = DB_ACQUIRE_TIMEOUT;
