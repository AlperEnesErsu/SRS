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

  // ensure Platform is imported
  if (!content.includes("Platform,")) {
    content = content.replace(
      /import \{([^}]*)\} from ['"]react-native['"];/,
      (match, p1) => {
        // Avoid duplicate Platform import
        if (p1.includes("Platform")) return match;
        return `import { Platform, ${p1} } from 'react-native';`;
      },
    );
  }

  // Find all <TouchableOpacity style={xyz} ...>
  // We will replace `style={xyz}` with `style={[xyz, Platform.OS === 'web' && { cursor: 'pointer' }]}`
  // Handle case where style is already an array: `style={[xyz, abc]}` -> `style={[[xyz, abc], Platform.OS === 'web' && {cursor: 'pointer'}]}`

  content = content.replace(
    /<TouchableOpacity([^>]*)style=\{([^}]*)\}([^>]*)>/g,
    (match, before, styleContent, after) => {
      // Check if we already appended it
      if (styleContent.includes("cursor:")) return match;

      let newStyle = `[${styleContent}, Platform.OS === 'web' && { cursor: 'pointer' } as any]`;
      return `<TouchableOpacity${before}style={${newStyle}}${after}>`;
    },
  );

  fs.writeFileSync(f, content);
  console.log("Processed", f);
});

// For Button.tsx, we have a custom getBackgroundColor which isn't affected directly by the regex if style comes last or has newlines:
// Let's manually double check Button.tsx
