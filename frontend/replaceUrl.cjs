const fs = require('fs');
const path = require('path');

const directory = path.join(__dirname, 'src');

const getFiles = (dir, filesList = []) => {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filePath = path.join(dir, file);
    if (fs.statSync(filePath).isDirectory()) {
      getFiles(filePath, filesList);
    } else {
      if (filePath.endsWith('.jsx') || filePath.endsWith('.js')) {
        filesList.push(filePath);
      }
    }
  }
  return filesList;
};

const replaceInFiles = () => {
  const files = getFiles(directory);
  
  for (const file of files) {
    let content = fs.readFileSync(file, 'utf8');
    let changed = false;

    // Fix template literals: `http://localhost:5000${...}` => `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'}${...}`
    const regex1 = /`http:\/\/localhost:5000\$\{/g;
    if (regex1.test(content)) {
      content = content.replace(regex1, "`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'}$\{");
      changed = true;
    }

    // Fix direct string matches: 'http://localhost:5000' => (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000')
    const regex2 = /'http:\/\/localhost:5000'/g;
    if (regex2.test(content)) {
      content = content.replace(regex2, "(import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000')");
      changed = true;
    }
    
    // Fix API URL string matches: 'http://localhost:5000/api' is already fixed manually in api.js, but just in case
    
    if (changed) {
      fs.writeFileSync(file, content, 'utf8');
      console.log(`Updated: ${file}`);
    }
  }
  console.log('Replacement complete.');
};

replaceInFiles();
