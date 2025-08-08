export interface Transform2DMatrix {
	a: number; // scaleX
	b: number; // skewY
	c: number; // skewX
	d: number; // scaleY
	e: number; // translateX
	f: number; // translateY
}

export interface Transform3DMatrix {
	m11: number;
	m12: number;
	m13: number;
	m14: number;
	m21: number;
	m22: number;
	m23: number;
	m24: number;
	m31: number;
	m32: number;
	m33: number;
	m34: number;
	m41: number;
	m42: number;
	m43: number;
	m44: number;
}

/**
 * 将角度转换为弧度
 */
function degToRad(degrees: number): number {
	return (degrees * Math.PI) / 180;
}

/**
 * 创建单位矩阵
 */
export function createIdentityMatrix(): Transform3DMatrix {
	return {
		m11: 1,
		m12: 0,
		m13: 0,
		m14: 0,
		m21: 0,
		m22: 1,
		m23: 0,
		m24: 0,
		m31: 0,
		m32: 0,
		m33: 1,
		m34: 0,
		m41: 0,
		m42: 0,
		m43: 0,
		m44: 1,
	};
}

/**
 * 矩阵相乘
 */
export function multiplyMatrices(
	a: Transform3DMatrix,
	b: Transform3DMatrix
): Transform3DMatrix {
	return {
		m11: a.m11 * b.m11 + a.m12 * b.m21 + a.m13 * b.m31 + a.m14 * b.m41,
		m12: a.m11 * b.m12 + a.m12 * b.m22 + a.m13 * b.m32 + a.m14 * b.m42,
		m13: a.m11 * b.m13 + a.m12 * b.m23 + a.m13 * b.m33 + a.m14 * b.m43,
		m14: a.m11 * b.m14 + a.m12 * b.m24 + a.m13 * b.m34 + a.m14 * b.m44,

		m21: a.m21 * b.m11 + a.m22 * b.m21 + a.m23 * b.m31 + a.m24 * b.m41,
		m22: a.m21 * b.m12 + a.m22 * b.m22 + a.m23 * b.m32 + a.m24 * b.m42,
		m23: a.m21 * b.m13 + a.m22 * b.m23 + a.m23 * b.m33 + a.m24 * b.m43,
		m24: a.m21 * b.m14 + a.m22 * b.m24 + a.m23 * b.m34 + a.m24 * b.m44,

		m31: a.m31 * b.m11 + a.m32 * b.m21 + a.m33 * b.m31 + a.m34 * b.m41,
		m32: a.m31 * b.m12 + a.m32 * b.m22 + a.m33 * b.m32 + a.m34 * b.m42,
		m33: a.m31 * b.m13 + a.m32 * b.m23 + a.m33 * b.m33 + a.m34 * b.m43,
		m34: a.m31 * b.m14 + a.m32 * b.m24 + a.m33 * b.m34 + a.m34 * b.m44,

		m41: a.m41 * b.m11 + a.m42 * b.m21 + a.m43 * b.m31 + a.m44 * b.m41,
		m42: a.m41 * b.m12 + a.m42 * b.m22 + a.m43 * b.m32 + a.m44 * b.m42,
		m43: a.m41 * b.m13 + a.m42 * b.m23 + a.m43 * b.m33 + a.m44 * b.m43,
		m44: a.m41 * b.m14 + a.m42 * b.m24 + a.m43 * b.m34 + a.m44 * b.m44,
	};
}

/**
 * 创建平移矩阵
 */
export function createTranslateMatrix(
	x: number,
	y: number,
	z: number = 0
): Transform3DMatrix {
	return {
		m11: 1,
		m12: 0,
		m13: 0,
		m14: 0,
		m21: 0,
		m22: 1,
		m23: 0,
		m24: 0,
		m31: 0,
		m32: 0,
		m33: 1,
		m34: 0,
		m41: x,
		m42: y,
		m43: z,
		m44: 1,
	};
}

/**
 * 创建缩放矩阵
 */
export function createScaleMatrix(
	x: number,
	y: number,
	z: number = 1
): Transform3DMatrix {
	return {
		m11: x,
		m12: 0,
		m13: 0,
		m14: 0,
		m21: 0,
		m22: y,
		m23: 0,
		m24: 0,
		m31: 0,
		m32: 0,
		m33: z,
		m34: 0,
		m41: 0,
		m42: 0,
		m43: 0,
		m44: 1,
	};
}

/**
 * 创建旋转矩阵 (绕Z轴)
 */
export function createRotateMatrix(angle: number): Transform3DMatrix {
	const rad = degToRad(angle);
	const cos = Math.cos(rad);
	const sin = Math.sin(rad);

	return {
		m11: cos,
		m12: sin,
		m13: 0,
		m14: 0,
		m21: -sin,
		m22: cos,
		m23: 0,
		m24: 0,
		m31: 0,
		m32: 0,
		m33: 1,
		m34: 0,
		m41: 0,
		m42: 0,
		m43: 0,
		m44: 1,
	};
}

/**
 * 创建绕X轴旋转矩阵
 */
export function createRotateXMatrix(angle: number): Transform3DMatrix {
	const rad = degToRad(angle);
	const cos = Math.cos(rad);
	const sin = Math.sin(rad);

	return {
		m11: 1,
		m12: 0,
		m13: 0,
		m14: 0,
		m21: 0,
		m22: cos,
		m23: sin,
		m24: 0,
		m31: 0,
		m32: -sin,
		m33: cos,
		m34: 0,
		m41: 0,
		m42: 0,
		m43: 0,
		m44: 1,
	};
}

/**
 * 创建绕Y轴旋转矩阵
 */
export function createRotateYMatrix(angle: number): Transform3DMatrix {
	const rad = degToRad(angle);
	const cos = Math.cos(rad);
	const sin = Math.sin(rad);

	return {
		m11: cos,
		m12: 0,
		m13: -sin,
		m14: 0,
		m21: 0,
		m22: 1,
		m23: 0,
		m24: 0,
		m31: sin,
		m32: 0,
		m33: cos,
		m34: 0,
		m41: 0,
		m42: 0,
		m43: 0,
		m44: 1,
	};
}

/**
 * 创建倾斜矩阵
 */
export function createSkewMatrix(x: number, y: number): Transform3DMatrix {
	const tanX = Math.tan(degToRad(x));
	const tanY = Math.tan(degToRad(y));

	return {
		m11: 1,
		m12: tanY,
		m13: 0,
		m14: 0,
		m21: tanX,
		m22: 1,
		m23: 0,
		m24: 0,
		m31: 0,
		m32: 0,
		m33: 1,
		m34: 0,
		m41: 0,
		m42: 0,
		m43: 0,
		m44: 1,
	};
}

/**
 * 格式化矩阵为CSS matrix3d字符串
 */
export function formatMatrix3d(matrix: Transform3DMatrix): string {
	const values = [
		matrix.m11,
		matrix.m12,
		matrix.m13,
		matrix.m14,
		matrix.m21,
		matrix.m22,
		matrix.m23,
		matrix.m24,
		matrix.m31,
		matrix.m32,
		matrix.m33,
		matrix.m34,
		matrix.m41,
		matrix.m42,
		matrix.m43,
		matrix.m44,
	];

	return `matrix3d(${values.map((v) => Number(v.toFixed(6))).join(', ')})`;
}
