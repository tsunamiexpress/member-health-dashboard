import snowflake from "snowflake-sdk";

// Connection config from environment variables
const connectionConfig = {
  account: process.env.SNOWFLAKE_ACCOUNT || "",
  username: process.env.SNOWFLAKE_USERNAME || "",
  password: process.env.SNOWFLAKE_PASSWORD || "",
  warehouse: process.env.SNOWFLAKE_WAREHOUSE || "COMPUTE_WH",
  database: process.env.SNOWFLAKE_DATABASE || "PROD_DATA_WAREHOUSE",
  schema: process.env.SNOWFLAKE_SCHEMA || "MARTS_HISTORY",
};

export async function querySnowflake<T = Record<string, unknown>>(
  sql: string
): Promise<T[]> {
  return new Promise((resolve, reject) => {
    const connection = snowflake.createConnection(connectionConfig);

    connection.connect((err) => {
      if (err) {
        console.error("Snowflake connection error:", err);
        reject(err);
        return;
      }

      connection.execute({
        sqlText: sql,
        complete: (err, _stmt, rows) => {
          // Destroy connection after query
          connection.destroy((destroyErr) => {
            if (destroyErr) console.error("Error destroying connection:", destroyErr);
          });

          if (err) {
            console.error("Snowflake query error:", err);
            reject(err);
            return;
          }

          resolve((rows || []) as T[]);
        },
      });
    });
  });
}
