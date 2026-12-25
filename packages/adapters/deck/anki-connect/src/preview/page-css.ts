/** The backgrounds imitate the themes of Anki; the cards themselves know nothing about them. */
export const PAGE_CSS = `
body { margin: 1rem; font: 16px/1.5 system-ui, sans-serif; }
label { margin-right: 1rem; }
section { display: none; grid-template-columns: repeat(auto-fit, minmax(20rem, 1fr)); gap: 1rem; }
h3 { margin: 1rem 0 0.25rem; font-size: 0.85rem; }
.side { margin-bottom: 0.5rem; padding: 1rem; border: 1px solid #888; border-radius: 0.5rem; }
.side { background: #fff; color: #000; }
#dark:checked ~ section .side { background: #2c2c2c; color: #fff; }
`;
