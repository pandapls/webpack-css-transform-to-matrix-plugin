import {
	Transform3DMatrix,
	createIdentityMatrix,
	multiplyMatrices,
	createTranslateMatrix,
	createScaleMatrix,
	createRotateMatrix,
	createRotateXMatrix,
	createRotateYMatrix,
	createSkewMatrix,
	formatMatrix3d,
} from './transformUtils';

/**
 * 表示单个CSS transform函数的数据结构
 * @example { name: 'translate', args: [50, 100] }
 */
export interface TransformFunction {
	name: string; // transform函数名，如 'translate', 'rotate', 'scale'
	args: number[]; // 解析后的数值参数数组，已去除单位
}

/**
 * 解析CSS transform值，提取所有transform函数
 *
 * 这个函数负责：
 * 1. 清理CSS字符串格式
 * 2. 使用正则表达式匹配每个transform函数
 * 3. 解析参数并处理不同的CSS单位
 * 4. 返回结构化的函数列表
 *
 * @param transform - CSS transform属性值，如 "translate(50px, 100px) rotate(45deg)"
 * @returns 解析后的transform函数数组
 *
 * @example
 * parseTransform("translate(50px, 100px) rotate(45deg)")
 * // 返回: [
 * //   { name: 'translate', args: [50, 100] },
 * //   { name: 'rotate', args: [45] }
 * // ]
 */
export function parseTransform(transform: string): TransformFunction[] {
	const functions: TransformFunction[] = [];

	// 移除多余空白字符，但保留函数内部的必要空格
	// 例：" translate( 50px , 100px ) " → "translate(50px,100px)"
	const cleanTransform = transform.replace(/\s+/g, '');

	// 正则表达式解释：
	// ([a-zA-Z0-9]+) - 捕获函数名（字母数字组合）
	// \( - 匹配左括号
	// ([^)]+) - 捕获括号内的所有内容（非右括号字符）
	// \) - 匹配右括号
	// g - 全局匹配，找到所有符合的函数
	const functionRegex = /([a-zA-Z0-9]+)\(([^)]+)\)/g;
	let match;

	// 循环执行正则匹配，直到找不到更多匹配项
	while ((match = functionRegex.exec(cleanTransform)) !== null) {
		const name = match[1]; // 第一个捕获组：函数名
		const argsStr = match[2]; // 第二个捕获组：参数字符串

		// 解析参数字符串，处理不同CSS单位
		const args = argsStr.split(',').map((arg) => {
			const trimmed = arg.trim();

			// CSS角度单位处理
			if (trimmed.endsWith('deg')) {
				// 度数直接返回，保持原值
				return parseFloat(trimmed);
			} else if (trimmed.endsWith('rad')) {
				// 弧度转换为度数：rad * 180 / π
				return (parseFloat(trimmed) * 180) / Math.PI;
			} else if (
				// CSS长度单位处理
				trimmed.endsWith('px') || // 像素
				trimmed.endsWith('em') || // 相对单位
				trimmed.endsWith('rem') || // 根元素相对单位
				trimmed.endsWith('%') // 百分比
			) {
				// 对于长度单位，直接提取数值（单位信息在矩阵计算中不需要）
				return parseFloat(trimmed);
			}
			// 无单位数值或无法解析的情况，返回数值或0
			return parseFloat(trimmed) || 0;
		});

		// 将解析结果添加到函数列表
		functions.push({ name, args });
	}

	return functions;
}

/**
 * 将单个transform函数转换为对应的3D变换矩阵
 *
 * 这是核心转换逻辑，每种transform函数都对应特定的矩阵操作：
 * - translate系列 → 平移矩阵
 * - scale系列 → 缩放矩阵
 * - rotate系列 → 旋转矩阵
 * - skew系列 → 倾斜矩阵
 * - matrix系列 → 直接构造矩阵
 *
 * @param func - 单个transform函数对象
 * @returns 对应的4x4变换矩阵
 */
function transformFunctionToMatrix(func: TransformFunction): Transform3DMatrix {
	const { name, args } = func;

	switch (name) {
		// === 平移变换系列 ===
		case 'translate':
			// translate(x, y) → 2D平移，z=0
			// 创建平移矩阵：[1,0,0,0; 0,1,0,0; 0,0,1,0; x,y,0,1]
			return createTranslateMatrix(args[0] || 0, args[1] || 0, 0);

		case 'translateX':
			// translateX(x) → 仅X轴平移
			return createTranslateMatrix(args[0] || 0, 0, 0);

		case 'translateY':
			// translateY(y) → 仅Y轴平移
			return createTranslateMatrix(0, args[0] || 0, 0);

		case 'translateZ':
			// translateZ(z) → 仅Z轴平移（3D效果）
			return createTranslateMatrix(0, 0, args[0] || 0);

		case 'translate3d':
			// translate3d(x, y, z) → 完整3D平移
			return createTranslateMatrix(args[0] || 0, args[1] || 0, args[2] || 0);

		// === 缩放变换系列 ===
		case 'scale':
			// scale(x) 或 scale(x, y)
			const scaleX = args[0] || 1;
			// 如果只有一个参数，Y轴使用相同缩放比例
			const scaleY = args[1] !== undefined ? args[1] : scaleX;
			// Z轴保持不变（缩放比例为1）
			return createScaleMatrix(scaleX, scaleY, 1);

		case 'scaleX':
			// scaleX(x) → 仅X轴缩放
			return createScaleMatrix(args[0] || 1, 1, 1);

		case 'scaleY':
			// scaleY(y) → 仅Y轴缩放
			return createScaleMatrix(1, args[0] || 1, 1);

		case 'scaleZ':
			// scaleZ(z) → 仅Z轴缩放（3D效果）
			return createScaleMatrix(1, 1, args[0] || 1);

		case 'scale3d':
			// scale3d(x, y, z) → 完整3D缩放
			return createScaleMatrix(args[0] || 1, args[1] || 1, args[2] || 1);

		// === 旋转变换系列 ===
		case 'rotate':
		case 'rotateZ':
			// rotate(angle) 和 rotateZ(angle) 都是绕Z轴旋转（2D旋转）
			// 创建绕Z轴的旋转矩阵
			return createRotateMatrix(args[0] || 0);

		case 'rotateX':
			// rotateX(angle) → 绕X轴旋转（3D效果，如翻书效果）
			return createRotateXMatrix(args[0] || 0);

		case 'rotateY':
			// rotateY(angle) → 绕Y轴旋转（3D效果，如转门效果）
			return createRotateYMatrix(args[0] || 0);

		// === 倾斜变换系列 ===
		case 'skew':
			// skew(x, y) → X和Y轴同时倾斜
			return createSkewMatrix(args[0] || 0, args[1] || 0);

		case 'skewX':
			// skewX(angle) → 仅X轴倾斜
			return createSkewMatrix(args[0] || 0, 0);

		case 'skewY':
			// skewY(angle) → 仅Y轴倾斜
			return createSkewMatrix(0, args[0] || 0);

		// === 直接矩阵定义 ===
		case 'matrix':
			// matrix(a, b, c, d, e, f) → 2D变换矩阵
			// CSS 2D matrix格式转换为4x4 3D矩阵
			if (args.length >= 6) {
				return {
					// 2D变换部分映射到3D矩阵的对应位置
					m11: args[0],
					m12: args[1],
					m13: 0,
					m14: 0, // [a, b, 0, 0]
					m21: args[2],
					m22: args[3],
					m23: 0,
					m24: 0, // [c, d, 0, 0]
					m31: 0,
					m32: 0,
					m33: 1,
					m34: 0, // [0, 0, 1, 0]
					m41: args[4],
					m42: args[5],
					m43: 0,
					m44: 1, // [e, f, 0, 1]
				};
			}
			break;

		case 'matrix3d':
			// matrix3d(m11,m12,...,m44) → 完整的4x4矩阵
			// 直接使用提供的16个参数构造3D矩阵
			if (args.length >= 16) {
				return {
					m11: args[0],
					m12: args[1],
					m13: args[2],
					m14: args[3],
					m21: args[4],
					m22: args[5],
					m23: args[6],
					m24: args[7],
					m31: args[8],
					m32: args[9],
					m33: args[10],
					m34: args[11],
					m41: args[12],
					m42: args[13],
					m43: args[14],
					m44: args[15],
				};
			}
			break;
	}

	// 如果遇到无法识别的函数名或参数不足，返回单位矩阵
	// 单位矩阵不会改变原有的变换效果
	return createIdentityMatrix();
}

/**
 * 将完整的CSS transform字符串转换为单个matrix3d字符串
 *
 * 这是整个转换流程的主入口函数，完成以下步骤：
 * 1. 验证输入有效性
 * 2. 解析所有transform函数
 * 3. 将每个函数转换为矩阵
 * 4. 按顺序执行矩阵乘法（从左到右）
 * 5. 格式化最终结果为CSS matrix3d字符串
 *
 * 矩阵乘法顺序很重要：
 * transform: translate(50px, 0) rotate(45deg)
 * 执行顺序：先平移，再旋转
 * 矩阵计算：最终矩阵 = 单位矩阵 × 平移矩阵 × 旋转矩阵
 *
 * @param transform - 完整的CSS transform属性值
 * @returns CSS matrix3d字符串或'none'
 *
 * @example
 * transformToMatrix3d("translate(50px, 100px) rotate(45deg)")
 * // 返回: "matrix3d(0.707107, 0.707107, 0, 0, -0.707107, 0.707107, 0, 0, 0, 0, 1, 0, 50, 100, 0, 1)"
 */
export function transformToMatrix3d(transform: string): string {
	// 输入验证：空值或'none'直接返回
	if (!transform || transform === 'none') {
		return 'none';
	}

	// 如果已经是matrix3d格式，直接返回（避免重复处理）
	if (transform.includes('matrix3d')) {
		return transform;
	}

	// 步骤1：解析transform字符串，获取所有函数
	const functions = parseTransform(transform);

	// 如果没有解析到任何有效函数，返回'none'
	if (functions.length === 0) {
		return 'none';
	}

	// 步骤2：从单位矩阵开始，依次应用每个transform函数
	// 单位矩阵作为初始状态：没有任何变换
	let resultMatrix = createIdentityMatrix();

	// 步骤3：按CSS中定义的顺序（从左到右）依次处理每个函数
	for (const func of functions) {
		// 将当前函数转换为对应的变换矩阵
		const matrix = transformFunctionToMatrix(func);

		// 矩阵乘法：result = result × current
		// 这相当于在之前所有变换的基础上，再应用当前变换
		resultMatrix = multiplyMatrices(resultMatrix, matrix);
	}

	// 步骤4：将最终的4x4矩阵格式化为CSS matrix3d字符串
	return formatMatrix3d(resultMatrix);
}
