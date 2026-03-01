## Packages
axios | Required for API calls with interceptors as per implementation notes
@monaco-editor/react | Code editor component for the interactive coding lessons
react-markdown | Rendering rich text/markdown content for lesson instructions
remark-gfm | GitHub flavored markdown support for tables and code blocks in lessons

## Notes
- Using Axios for all API calls with a custom interceptor for Bearer token auth.
- Token is stored in localStorage as 'auth_token'.
- Using React Resizable Panels for the split-pane IDE layout in lessons.
- Assumes Zod schemas and route manifests are exported from @shared/routes and @shared/schema.
