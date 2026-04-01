class ContextExtractor {
  static getParentByType(node, targetType) {
    let current = node.parent;
    while (current) {
      if (current.type === targetType) {
        return current;
      }
      current = current.parent;
    }
    return null;
  }

  static getNodeName(node) {
    if (!node) {
      return "Adsiz";
    }
    const idNode = node.children.find(
      (child) =>
        child.type === "simple_identifier" || child.type === "type_identifier"
    );
    return idNode ? idNode.text : "Anonim_Blok";
  }

  static getFullHierarchy(node) {
    const path = [];
    let current = node;

    while (current) {
      if (
        current.type.includes("declaration") ||
        current.type.includes("block") ||
        current.type.includes("statement")
      ) {
        const name = this.getNodeName(current);
        if (name !== "Adsiz" && name !== "Anonim_Blok") {
          path.push(`${current.type}(${name})`);
        } else {
          path.push(current.type);
        }
      }
      current = current.parent;
    }

    return path.reverse().join(" > ");
  }

  static extractLogicalBlock(node, sourceCode) {
    const fullLines = sourceCode.split("\n");

    const logicalParent =
      this.getParentByType(node, "function_declaration") ||
      this.getParentByType(node, "class_declaration") ||
      this.getParentByType(node, "init_block");

    if (logicalParent) {
      const start = logicalParent.startPosition.row;
      const end = logicalParent.endPosition.row + 1;
      return {
        code: fullLines.slice(start, end).join("\n"),
        hierarchy: this.getFullHierarchy(node),
        line: node.startPosition.row + 1
      };
    }

    const start = node.startPosition.row;
    const end = node.endPosition.row + 1;
    return {
      code: fullLines.slice(start, end).join("\n"),
      hierarchy: "Global_Context",
      line: start + 1
    };
  }
}

module.exports = ContextExtractor;
