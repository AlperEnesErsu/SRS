const fs = require('fs');
const files = [
  'app/(tabs)/inventory/[id].tsx',
  'app/(tabs)/inventory/index.tsx',
  'app/(tabs)/inventory/requisitions.tsx',
  'app/(tabs)/procurement/[id].tsx',
  'app/(tabs)/procurement/index.tsx',
  'src/components/Button.tsx'
];

files.forEach(f => {
  let content = fs.readFileSync(f, 'utf-8');
  content = content.replace(/import \{([^}]*)Pressable([^}]*)\} from (['"\\”])react-native(['"\\”]);/g, 'import {} from -native;');
  content = content.replace(/<Pressable/g, '<TouchableOpacity activeOpacity={0.7}');
  content = content.replace(/<\/Pressable>/g, '</TouchableOpacity>');
  
  // Replace standard style=({pressed}) => [...]
  content = content.replace(/style=\{\s*\(\{\s*pressed\s*\}\)\s*=>\s*(\[[\s\S]*?\]|\{[\s\S]*?\})\s*\}/g, 'style={}');
  // And fix any dynamic pressed boolean ref in those arrays specifically for Button.tsx:
  content = content.replace(/pressed && !disabled && !isLoading && styles.pressed,/g, '');
  
  fs.writeFileSync(f, content);
  console.log('Fixed', f);
});
