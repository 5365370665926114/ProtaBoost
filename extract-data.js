// Run: node extract-data.js
// Reads data from the bot and writes products-data.js for the site.
const fs = require("fs");
const path = require("path");

const dataPath = "c:\\xampp\\htdocs\\bot\\data\\data.txt";
const outPath = path.join(__dirname, "products-data.js");

let raw;
try {
  raw = fs.readFileSync(dataPath, "utf8");
} catch (e) {
  console.error("Could not read", dataPath, e.message);
  process.exit(1);
}

const data = JSON.parse(raw);
const categorias = (data.categorias || []).filter((c) => c.ativo !== 0);
const subcategorias = data.subcategorias || [];
const produtos = (data.produtos || []).filter((p) => p.ativo !== 0);

const out = `// Auto-generated from bot data. Run: node extract-data.js
window.PROTA_BOOST_DATA = ${JSON.stringify({
  categorias,
  subcategorias,
  produtos,
})};
`;

fs.writeFileSync(outPath, out, "utf8");
console.log("Written", produtos.length, "products,", categorias.length, "categories to", outPath);
