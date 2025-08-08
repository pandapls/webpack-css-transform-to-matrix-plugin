const path = require('path');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');

// 确保使用编译后的插件文件
const CssTransformToMatrixPlugin = require('../dist/index.js').default || require('../dist/index.js');

module.exports = {
    entry: './src/index.js',
    output: {
        path: path.resolve(__dirname, 'dist'),
        filename: 'bundle.js',
        clean: true
    },
    mode: 'development', // 使用开发模式便于调试
    module: {
        rules: [
            {
                test: /\.css$/i,
                use: [
                    MiniCssExtractPlugin.loader,
                    'css-loader'
                ],
            },
        ],
    },
    plugins: [
        new MiniCssExtractPlugin({
            filename: 'styles.css',
        }),
        new CssTransformToMatrixPlugin({
            enabled: true,
            keepOriginal: true, // 保留原始transform作为注释，便于调试
            only3d: false,      // 处理所有transform
            debug: true,        // 启用调试模式
            include: [/\.css$/i]
        }),
    ],
    devtool: 'source-map', // 启用source map便于调试
};