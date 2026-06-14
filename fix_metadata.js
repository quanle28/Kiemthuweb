const fs = require('fs');
const path = require('path');
const metadata = require('./utils/testcase-metadata');

const mapping = {
  // Search
  'TC37': 'TC15',
  'TC42': 'TC16',
  'TC43': 'TC17',
  // Product Detail
  'TC15': 'TC18',
  'TC16': 'TC19',
  'TC17': 'TC20',
  'TC18': 'TC21',
  'TC19': 'TC22',
  'TC20': 'TC23',
  'TC21': 'TC24',
  'TC38': 'TC25',
  // Cart
  'TC22': 'TC26',
  'TC23': 'TC27',
  'TC24': 'TC28',
  'TC25': 'TC29',
  'TC26': 'TC30',
  'TC27': 'TC31',
  'TC28': 'TC32',
  'TC39': 'TC33',
  // Checkout
  'TC29': 'TC34',
  'TC30': 'TC35',
  'TC40': 'TC36',
  // Responsive
  'TC31': 'TC37',
  'TC32': 'TC38',
  'TC33': 'TC39',
  'TC34': 'TC40',
  'TC35': 'TC41',
  'TC36': 'TC42',
  'TC41': 'TC43'
};

const newMetadata = {};

for (const key in metadata) {
  const oldMeta = metadata[key];
  const newKey = mapping[key] || key;
  const newMeta = { ...oldMeta };
  newMeta.id = newKey;
  newMeta.testCaseName = oldMeta.testCaseName.replace(key, newKey);
  newMetadata[newKey] = newMeta;
}

// sort newMetadata by key
const sortedKeys = Object.keys(newMetadata).sort((a, b) => {
  return parseInt(a.replace('TC', '')) - parseInt(b.replace('TC', ''));
});

let output = 'module.exports = {\n';
for (let i = 0; i < sortedKeys.length; i++) {
  const key = sortedKeys[i];
  const meta = newMetadata[key];
  output += `  ${key}: {\n`;
  output += `    id: "${meta.id}",\n`;
  output += `    req: "${meta.req}",\n`;
  output += `    testCaseName: "${meta.testCaseName}",\n`;
  output += `    preCondition: "${meta.preCondition}",\n`;
  output += `    procedure: ${JSON.stringify(meta.procedure)},\n`;
  output += `    expectedOutput: ${JSON.stringify(meta.expectedOutput)}\n`;
  if (i === sortedKeys.length - 1) {
    output += `  }\n`;
  } else {
    output += `  },\n`;
  }
}
output += '};\n';

fs.writeFileSync(path.join(__dirname, './utils/testcase-metadata.js'), output);
console.log('Fixed metadata successfully!');
