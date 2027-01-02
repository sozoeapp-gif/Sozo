// Use the self-contained browser build because Metro rewrites the package's
// tslib imports to a default export that tslib 1.x doesn't provide.
declare module "pdf-lib/dist/pdf-lib.esm.js" {
  export * from "pdf-lib";
}
