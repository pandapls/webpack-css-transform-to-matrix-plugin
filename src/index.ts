import { Compiler, Compilation, sources } from 'webpack';
import { transformToMatrix3d } from './utils/transformParser';

export interface PluginOptions {
	/**
	 * 是否启用插件
	 * @default true
	 */
	enabled?: boolean;

	/**
	 * 是否保留原有的transform属性作为备选
	 * @default false
	 */
	keepOriginal?: boolean;

	/**
	 * 是否只处理3D transform函数
	 * @default false
	 */
	only3d?: boolean;

	/**
	 * 排除的文件模式
	 */
	exclude?: RegExp[];

	/**
	 * 包含的文件模式
	 */
	include?: RegExp[];

	/**
	 * 调试模式
	 * @default false
	 */
	debug?: boolean;
}

export class CssTransformToMatrixPlugin {
	private options: Required<Omit<PluginOptions, 'exclude' | 'include'>> &
		Pick<PluginOptions, 'exclude' | 'include'>;

	constructor(options: PluginOptions = {}) {
		this.options = {
			enabled: true,
			keepOriginal: false,
			only3d: false,
			debug: false,
			exclude: [],
			include: [/\.css$/i, /\.scss$/i, /\.sass$/i, /\.less$/i],
			...options,
		};
	}

	apply(compiler: Compiler): void {
		if (!this.options.enabled) {
			return;
		}

		const pluginName = 'CssTransformToMatrixPlugin';

		compiler.hooks.compilation.tap(pluginName, (compilation: Compilation) => {
			// 处理CSS资源
			compilation.hooks.processAssets.tap(
				{
					name: pluginName,
					stage: Compilation.PROCESS_ASSETS_STAGE_OPTIMIZE,
				},
				(assets) => {
					for (const [assetName, asset] of Object.entries(assets)) {
						if (this.shouldProcessFile(assetName)) {
							try {
								const source = asset.source();
								const sourceContent =
									typeof source === 'string' ? source : source.toString();
								const processedSource = this.processCssContent(sourceContent);

								if (processedSource !== sourceContent) {
									compilation.updateAsset(
										assetName,
										new sources.RawSource(processedSource)
									);

									if (this.options.debug) {
										console.log(`[${pluginName}] Processed: ${assetName}`);
									}
								}
							} catch (error) {
								console.error(
									`[${pluginName}] Error processing ${assetName}:`,
									error
								);
							}
						}
					}
				}
			);
		});
	}

	private shouldProcessFile(filename: string): boolean {
		// 检查exclude规则
		if (this.options.exclude && this.options.exclude.length > 0) {
			if (this.options.exclude.some((pattern) => pattern.test(filename))) {
				return false;
			}
		}

		// 检查include规则
		if (this.options.include && this.options.include.length > 0) {
			return this.options.include.some((pattern) => pattern.test(filename));
		}

		return true;
	}

	private processCssContent(content: string): string {
		// 匹配transform属性的正则表达式，支持多行和各种格式
		const transformRegex = /(^|[\s\{;])(transform\s*:\s*)([^;}]+)/gim;

		return content.replace(
			transformRegex,
			(match, prefix, property, transformValue) => {
				const trimmedValue = transformValue.trim();

				if (trimmedValue === 'none' || !trimmedValue) {
					return match;
				}

				// 如果已经是matrix3d，根据配置决定是否跳过
				if (trimmedValue.includes('matrix3d')) {
					return match;
				}

				// 如果启用only3d选项，检查是否包含3D函数
				if (this.options.only3d && !this.has3dTransforms(trimmedValue)) {
					return match;
				}

				try {
					const matrix3d = transformToMatrix3d(trimmedValue);

					if (matrix3d === 'none' || matrix3d === trimmedValue) {
						return match;
					}

					// 构建新的CSS规则
					let result = `${prefix}${property}${matrix3d}`;

					// 如果需要保留原有属性作为备选
					if (this.options.keepOriginal) {
						result += `; /* Original: transform: ${trimmedValue} */`;
					}

					if (this.options.debug) {
						console.log(`[Transform] ${trimmedValue} → ${matrix3d}`);
					}

					return result;
				} catch (error) {
					console.warn(
						`[CssTransformToMatrixPlugin] Failed to process transform: ${trimmedValue}`,
						error
					);
					return match;
				}
			}
		);
	}

	/**
	 * 检查transform值是否包含3D函数
	 */
	private has3dTransforms(transform: string): boolean {
		const transform3dFunctions = [
			'translate3d',
			'translateZ',
			'scale3d',
			'scaleZ',
			'rotate3d',
			'rotateX',
			'rotateY',
			'rotateZ',
			'matrix3d',
			'perspective',
		];

		return transform3dFunctions.some((func) =>
			transform.toLowerCase().includes(func.toLowerCase())
		);
	}
}

// 默认导出
export default CssTransformToMatrixPlugin;
