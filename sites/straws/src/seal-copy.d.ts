// A second copy of a module, asked for with a query (see scripts/today.ts).
declare module "*/deck/seal?today" {
  export const sealPath: (text: string) => string;
}
