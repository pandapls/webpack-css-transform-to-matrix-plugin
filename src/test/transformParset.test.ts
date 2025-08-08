import { transformToMatrix3d, parseTransform } from '../utils/transformParser';

describe('Transform Parser', () => {
	describe('parseTransform', () => {
		it('should parse single transform function', () => {
			const result = parseTransform('translate(50px, 100px)');
			expect(result).toEqual([{ name: 'translate', args: [50, 100] }]);
		});

		it('should parse multiple transform functions', () => {
			const result = parseTransform(
				'translate(10px, 20px) rotate(45deg) scale(1.5)'
			);
			expect(result).toEqual([
				{ name: 'translate', args: [10, 20] },
				{ name: 'rotate', args: [45] },
				{ name: 'scale', args: [1.5] },
			]);
		});

		it('should handle degree units', () => {
			const result = parseTransform('rotate(30deg)');
			expect(result).toEqual([{ name: 'rotate', args: [30] }]);
		});

		it('should handle radian units', () => {
			const result = parseTransform('rotate(1.57rad)');
			expect(result[0].args[0]).toBeCloseTo(89.95, 1);
		});

		it('should handle pixel units', () => {
			const result = parseTransform('translate(10px, 20px)');
			expect(result).toEqual([{ name: 'translate', args: [10, 20] }]);
		});
	});

	describe('transformToMatrix3d', () => {
		it('should handle none value', () => {
			expect(transformToMatrix3d('none')).toBe('none');
			expect(transformToMatrix3d('')).toBe('none');
		});

		it('should convert translate to matrix3d', () => {
			const result = transformToMatrix3d('translate(50px, 100px)');
			console.log('Translate test result:', result); // 调试信息
			expect(result).toContain('matrix3d');
			expect(result).toContain('50');
			expect(result).toContain('100');
		});

		it('should convert rotate to matrix3d', () => {
			const result = transformToMatrix3d('rotate(90deg)');
			expect(result).toContain('matrix3d');
			// 90度旋转应该产生特定的矩阵值
			expect(result).toMatch(/matrix3d\(0,\s*1/);
		});

		it('should convert scale to matrix3d', () => {
			const result = transformToMatrix3d('scale(2, 3)');
			expect(result).toContain('matrix3d');
			expect(result).toContain('2');
			expect(result).toContain('3');
		});

		it('should handle complex transforms', () => {
			const result = transformToMatrix3d(
				'translate(10px, 20px) rotate(45deg) scale(1.5)'
			);
			expect(result).toContain('matrix3d');
			expect(result).toMatch(/matrix3d\([^)]+\)/);
		});

		it('should preserve existing matrix3d', () => {
			const matrix3d =
				'matrix3d(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 50, 100, 0, 1)';
			expect(transformToMatrix3d(matrix3d)).toBe(matrix3d);
		});

		it('should handle 3D transforms', () => {
			const result = transformToMatrix3d('translate3d(10px, 20px, 30px)');
			console.log('Translate3d test result:', result); // 调试信息
			expect(result).toContain('matrix3d');
			expect(result).toContain('10');
			expect(result).toContain('20');
			expect(result).toContain('30');
		});

		it('should handle skew transforms', () => {
			const result = transformToMatrix3d('skew(15deg, 30deg)');
			expect(result).toContain('matrix3d');
		});

		it('should handle identity transform', () => {
			const result = transformToMatrix3d(
				'scale(1) translate(0, 0) rotate(0deg)'
			);
			expect(result).toContain('matrix3d');
		});

		it('should handle single value scale', () => {
			const result = transformToMatrix3d('scale(2)');
			expect(result).toContain('matrix3d');
			expect(result).toContain('2');
		});

		it('should handle translateX and translateY', () => {
			const resultX = transformToMatrix3d('translateX(50px)');
			const resultY = transformToMatrix3d('translateY(100px)');

			expect(resultX).toContain('matrix3d');
			expect(resultX).toContain('50');

			expect(resultY).toContain('matrix3d');
			expect(resultY).toContain('100');
		});

		it('should handle translateZ', () => {
			const result = transformToMatrix3d('translateZ(25px)');
			expect(result).toContain('matrix3d');
			expect(result).toContain('25');
		});
	});
});
