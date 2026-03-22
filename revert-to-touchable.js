const fs = require("fs");
const files = [
  "app/(tabs)/inventory/[id].tsx",
  "app/(tabs)/inventory/index.tsx",
  "app/(tabs)/inventory/requisitions.tsx",
  "app/(tabs)/procurement/[id].tsx",
  "app/(tabs)/procurement/index.tsx",
  "src/components/Button.tsx",
];

files.forEach((f) => {
  let content = fs.readFileSync(f, "utf8");
  content = content.replace(
    /import \{([^}]*)Pressable([^}]*)\} from (['"])react-native(['"]);/g,
    "import {$1TouchableOpacity$2} from $3react-native$4;",
  );
  content = content.replace(
    /<Pressable/g,
    "<TouchableOpacity activeOpacity={0.7}",
  );
  content = content.replace(/<\/Pressable>/g, "</TouchableOpacity>");
  content = content.replace(
    /style=\{\s*\(\{\s*pressed\s*\}\)\s*=>\s*(\[[\s\S]*?\]|\{[\s\S]*?\})\s*\}/g,
    "style={$1}",
  );
  content = content.replace(
    /\s*pressed && !disabled && !isLoading && styles\.pressed,/g,
    "",
  );

  // also specifically change pressableStyle in requisitions.tsx
  if (f.includes("requisitions.tsx")) {
    content = content.replace(/pressableStyle/g, "touchableStyle");
  }

  fs.writeFileSync(f, content);
  console.log("Fixed", f);
});
