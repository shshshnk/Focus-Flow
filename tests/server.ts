import { createServer } from "vite";
export default async function setup() {
  const app = await createServer({ server: { port: 5181, strictPort: true } });
  await app.listen();
  return async () => {
    await app.close();
  };
}
