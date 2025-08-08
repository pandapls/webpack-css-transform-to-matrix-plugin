// 导入CSS样式
import './styles.css';

console.log('🎯 CSS Transform to Matrix3D Plugin Demo');
console.log('查看生成的CSS文件，所有transform属性都会被转换为matrix3d格式');

// 添加一些动态效果
document.addEventListener('DOMContentLoaded', () => {
    const boxes = document.querySelectorAll('.demo-box');

    boxes.forEach((box, index) => {
        // 添加点击事件
        box.addEventListener('click', function () {
            // 临时添加一个额外的transform
            const currentTransform = window.getComputedStyle(this).transform;
            console.log(`Box ${index + 1} current transform:`, currentTransform);

            // 添加缩放效果
            this.style.transform = currentTransform + ' scale(1.1)';

            setTimeout(() => {
                this.style.transform = currentTransform;
            }, 200);
        });

        // 显示计算后的transform值
        setTimeout(() => {
            const computedStyle = window.getComputedStyle(box);
            console.log(`${box.className} computed transform:`, computedStyle.transform);
        }, 100);
    });

    // 显示插件转换结果
    console.log('=== Transform转换结果 ===');
    console.log('原始CSS中的transform属性已被转换为matrix3d格式');
    console.log('这样可以获得更好的性能和硬件加速支持');
});