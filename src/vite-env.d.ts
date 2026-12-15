/// <reference types="vite/client" />

declare module '*data/websites.yaml' {
  const catalog: {
    schemaVersion: 1;
    categories: { id: string; name: string; sites: import('./shortcuts/websiteCatalog').CatalogSite[] }[];
  };
  export default catalog;
}
