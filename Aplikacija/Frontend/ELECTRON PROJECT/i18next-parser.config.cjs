module.exports = {
  locales: ['en', 'sr'],
  // Sada tačno gađa tvoj src/localisation folder
  output: 'src/localisation/$LOCALE.json', 
  input: ['src/**/*.{js,jsx}'], 
  sort: true,
  createOldCatalogs: false,
  keySeparator: false,
  namespaceSeparator: false,
  useKeysAsDefaultValue: true 
};