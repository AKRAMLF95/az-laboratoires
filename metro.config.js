const { getDefaultConfig } = require('expo/metro-config')

const config = getDefaultConfig(__dirname)

// Redirige @supabase/node-fetch vers node-fetch (compatible React Native)
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === '@supabase/node-fetch') {
    try {
      return {
        filePath: require.resolve('node-fetch/lib/index.js'),
        type: 'sourceFile',
      }
    } catch {
      // Fallback : laisse Metro résoudre normalement
      return context.resolveRequest(context, moduleName, platform)
    }
  }
  return context.resolveRequest(context, moduleName, platform)
}

module.exports = config
