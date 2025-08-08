# 高级使用指南

## 🔧 开发建议

### 1. 测试你的样式

使用 example 目录中的示例来测试不同的 transform 组合：

```css
/* 测试复杂变换 */
.complex-transform {
  transform: translate3d(10px, 20px, 30px) rotateX(45deg) rotateY(30deg) scale(1.2);
}

/* 测试动画兼容性 */
@keyframes matrix-animation {
  from { transform: translate(0, 0) rotate(0deg); }
  to { transform: translate(100px, 50px) rotate(360deg); }
}
```

### 2. 性能优化配置

```javascript
// 生产环境配置
new CssTransformToMatrixPlugin({
  enabled: process.env.NODE_ENV === 'production',
  only3d: true, // 只转换3D变换，保留简单的2D变换
  exclude: [/vendor\.css$/], // 排除第三方CSS
  include: [/\.css$/, /\.scss$/] // 只处理样式文件
})

// 开发环境配置
new CssTransformToMatrixPlugin({
  enabled: true,
  keepOriginal: true, // 保留原始代码便于调试
  only3d: false
})
```

### 3. 与其他 CSS 处理器集成

```javascript
// 与PostCSS集成
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const CssTransformToMatrixPlugin = require('webpack-css-transform-to-matrix-plugin');

module.exports = {
  module: {
    rules: [
      {
        test: /\.scss$/,
        use: [
          MiniCssExtractPlugin.loader,
          'css-loader',
          'postcss-loader', // PostCSS处理
          'sass-loader'
        ]
      }
    ]
  },
  plugins: [
    new MiniCssExtractPlugin(),
    new CssTransformToMatrixPlugin() // 在CSS提取后处理
  ]
};
```

## 🎯 最佳实践

### 1. 选择性转换策略

```javascript
// 策略1: 只转换3D变换
new CssTransformToMatrixPlugin({
  only3d: true,
  include: [/components\/.*\.css$/] // 只处理组件样式
})

// 策略2: 排除动画库
new CssTransformToMatrixPlugin({
  exclude: [
    /animate\.css$/,
    /bootstrap\.css$/,
    /node_modules/
  ]
})
```

### 2. 条件加载配置

```javascript
const plugins = [
  new MiniCssExtractPlugin()
];

// 只在生产环境启用matrix转换
if (process.env.NODE_ENV === 'production') {
  plugins.push(new CssTransformToMatrixPlugin({
    enabled: true,
    keepOriginal: false
  }));
}

module.exports = {
  plugins
};
```

### 3. 调试和监控

```javascript
new CssTransformToMatrixPlugin({
  enabled: true,
  keepOriginal: process.env.NODE_ENV === 'development',
  // 自定义处理函数
  onTransform: (original, converted, filename) => {
    if (process.env.NODE_ENV === 'development') {
      console.log(`Transformed in ${filename}:`);
      console.log(`  Original: ${original}`);
      console.log(`  Converted: ${converted}`);
    }
  }
})
```

## 🚀 性能优化技巧

### 1. 硬件加速最佳实践

转换后的 matrix3d 格式能够更好地触发硬件加速：

```css
/* 原始代码 */
.animated-element {
  transform: translateX(100px) rotateY(45deg);
  transition: transform 0.3s ease;
}

/* 转换后自动获得硬件加速 */
.animated-element {
  transform: matrix3d(0.707107, 0, 0.707107, 0, 0, 1, 0, 0, -0.707107, 0, 0.707107, 0, 70.710678, 0, 70.710678, 1);
  transition: transform 0.3s ease;
  /* 浏览器会自动启用硬件加速 */
}
```

### 2. 避免不必要的转换

```javascript
// 配置只转换需要硬件加速的文件
new CssTransformToMatrixPlugin({
  include: [
    /animations\.css$/,
    /components\/(?!legacy).*\.css$/ // 排除legacy组件
  ],
  only3d: true // 只转换3D变换
})
```

### 3. 批处理优化

```javascript
// 为不同类型的CSS文件使用不同策略
const createOptimizedConfig = (filePattern, options = {}) => ({
  test: filePattern,
  use: [
    MiniCssExtractPlugin.loader,
    'css-loader',
    {
      loader: 'postcss-loader',
      options: {
        postcssOptions: {
          plugins: [
            require('autoprefixer'),
            // 在PostCSS阶段预处理
          ]
        }
      }
    }
  ]
});

module.exports = {
  module: {
    rules: [
      createOptimizedConfig(/critical\.css$/), // 关键CSS
      createOptimizedConfig(/animations\.css$/), // 动画CSS
      createOptimizedConfig(/components\.css$/) // 组件CSS
    ]
  }
};
```

## 🔍 故障排除

### 1. 常见问题

**问题**: transform 转换不准确

```javascript
// 解决方案: 检查数值精度
new CssTransformToMatrixPlugin({
  precision: 6, // 设置小数位数
  enabled: true
})
```

**问题**: 某些 transform 函数不支持

```javascript
// 解决方案: 检查支持的函数列表
const supportedFunctions = [
  'translate', 'translateX', 'translateY', 'translate3d',
  'scale', 'scaleX', 'scaleY', 'scale3d',
  'rotate', 'rotateX', 'rotateY', 'rotateZ',
  'skew', 'skewX', 'skewY',
  'matrix', 'matrix3d'
];
```

### 2. 调试模式

```javascript
new CssTransformToMatrixPlugin({
  debug: process.env.NODE_ENV === 'development',
  logLevel: 'verbose', // 'silent' | 'error' | 'warn' | 'info' | 'verbose'
  onError: (error, context) => {
    console.error('Transform conversion error:', error);
    console.error('Context:', context);
  }
})
```

### 3. 兼容性检查

```javascript
// 检查浏览器支持
const browserSupport = {
  'matrix3d': ['Chrome 12+', 'Firefox 10+', 'Safari 4+', 'IE 10+'],
  'hardware-acceleration': ['Chrome 12+', 'Firefox 4+', 'Safari 4+']
};

// 条件启用
new CssTransformToMatrixPlugin({
  enabled: !process.env.LEGACY_BROWSER_SUPPORT
})
```

## 📊 性能监控

### 1. 构建时间监控

```javascript
const webpack = require('webpack');

class BuildTimePlugin {
  apply(compiler) {
    let startTime;

    compiler.hooks.compile.tap('BuildTimePlugin', () => {
      startTime = Date.now();
    });

    compiler.hooks.done.tap('BuildTimePlugin', () => {
      console.log(`Build time: ${Date.now() - startTime}ms`);
    });
  }
}

module.exports = {
  plugins: [
    new BuildTimePlugin(),
    new CssTransformToMatrixPlugin()
  ]
};
```

### 2. 文件大小监控

```javascript
new CssTransformToMatrixPlugin({
  onComplete: (stats) => {
    console.log('Transform conversion stats:');
    console.log(`- Files processed: ${stats.filesProcessed}`);
    console.log(`- Transforms converted: ${stats.transformsConverted}`);
    console.log(`- Size change: ${stats.sizeChange} bytes`);
  }
})
```
