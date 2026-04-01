const Parser = require("tree-sitter");
const Kotlin = require("tree-sitter-kotlin");
const { ruleDictionary } = require("./rulesConfig");
const ContextExtractor = require("./contextExtractor");

class KotlinAstAnalyzer {
  constructor() {
    this.parser = new Parser();
    this.parser.setLanguage(Kotlin);
    this.dictionaryEntries = Object.entries(ruleDictionary);
  }

  isInsideIgnoredZone(node) {
    if (node.type === "import_header" || node.type === "package_header") {
      return true;
    }
    return (
      ContextExtractor.getParentByType(node, "import_header") ||
      ContextExtractor.getParentByType(node, "package_header")
    );
  }

  findSpecialTokenMatch(node) {
    const text = node.text;
    if (!text) {
      return null;
    }

    const type = node.type || "";
    const isSpecialSurface = type.includes("annotation") || type.includes("string");
    if (!isSpecialSurface) {
      return null;
    }

    for (const [token, category] of this.dictionaryEntries) {
      if (text.includes(token)) {
        return { keyword: token, category };
      }
    }
    return null;
  }

  analyze(sourceCode) {
    const tree = this.parser.parse(sourceCode);
    const candidates = [];
    const cursor = tree.walk();
    let reachedRoot = false;

    while (!reachedRoot) {
      const node = cursor.currentNode;

      if (!this.isInsideIgnoredZone(node)) {
        let found = false;
        let keyword = "";
        let category = "";

        if (node.type === "while_statement" || node.type === "for_statement") {
          found = true;
          keyword = "Döngü_Kullanımı";
          category = "ENERGY_RESOURCE_RISK";
        } else if (
          node.type === "simple_identifier" ||
          node.type === "type_identifier"
        ) {
          if (Object.prototype.hasOwnProperty.call(ruleDictionary, node.text)) {
            category = ruleDictionary[node.text];
            found = true;
            keyword = node.text;
          }
        } else {
          const specialMatch = this.findSpecialTokenMatch(node);
          if (specialMatch) {
            found = true;
            keyword = specialMatch.keyword;
            category = specialMatch.category;
          }
        }

        if (found) {
          const blockData = ContextExtractor.extractLogicalBlock(node, sourceCode);
          const id = `${keyword}-${blockData.line}`;
          if (!candidates.some((candidate) => candidate.id === id)) {
            candidates.push({ id, keyword, risk_category: category, ...blockData });
          }
        }
      }

      if (cursor.gotoFirstChild()) {
        continue;
      }
      if (cursor.gotoNextSibling()) {
        continue;
      }

      let retracing = true;
      while (retracing) {
        if (!cursor.gotoParent()) {
          retracing = false;
          reachedRoot = true;
        } else if (cursor.gotoNextSibling()) {
          retracing = false;
        }
      }
    }

    return candidates;
  }
}

module.exports = KotlinAstAnalyzer;
