### 基于因子分析法的精神生活质量综合得分计算Python实现指南

#### 一、数据预处理与适用性检验（关键步骤）

1. ​**数据标准化**​  
    需对B4、B6、D15、E2等各维度下的指标进行标准化处理（推荐Z-score标准化，消除量纲差异）。若数据存在方向差异（如正向/逆向指标），需先进行方向统一。
    
    python
    
    ```python
    from sklearn.preprocessing import StandardScaler
    scaler = StandardScaler()
    scaled_data = scaler.fit_transform(your_data)
    ```
    
2. ​**KMO与Bartlett检验**​  
    通过因子分析适用性检验确保数据有效性（网页2、6、8均强调此步骤）：
    
    python
    
    ```python
    from factor_analyzer.factor_analyzer import calculate_kmo, calculate_bartlett_sphericity
    kmo_all, kmo_model = calculate_kmo(scaled_data)
    chi_square, p_value = calculate_bartlett_sphericity(scaled_data)
    # 要求：KMO >0.6且Bartlett检验p<0.05（网页6示例KMO=0.88）
    ```
    

#### 二、因子提取与权重计算（核心流程）

1. ​**确定因子数量**​
    
    - 使用特征根>1准则或累积方差解释率>70%（网页6采用特征根法）
    
    python
    
    ```python
    from factor_analyzer import FactorAnalyzer
    fa = FactorAnalyzer(rotation=None)
    fa.fit(scaled_data)
    ev, v = fa.get_eigenvalues() # 绘制碎石图观察拐点
    ```
    
2. ​**因子旋转与载荷矩阵**​  
    采用最大方差法（Varimax）提高因子解释性（网页6、8推荐）：
    
    python
    
    ```python
    fa = FactorAnalyzer(n_factors=3, rotation='varimax') # 假设提取3个因子
    fa.fit(scaled_data)
    loadings = fa.loadings_ # 因子载荷矩阵（网页6表格示例）
    ```
    
3. ​**权重计算公式**​  
    根据旋转后的方差解释率归一化计算权重（网页7、8核心方法）：
    
    python
    
    ```python
    variance = fa.get_factor_variance()[1] # 旋转后各因子方差贡献率
    weights = variance / variance.sum() # 归一化权重（网页8示例权重换算）
    ```
    

#### 三、综合得分计算（Python实现模板）

python

```python
# 计算因子得分
factor_scores = fa.transform(scaled_data) 

# 构建权重向量（假设提取3个因子）
weights = np.array([0.35, 0.32, 0.33]) # 根据实际方差贡献率调整

# 计算综合得分
composite_score = np.dot(factor_scores, weights) 

# 结果标准化（可选）
final_score = (composite_score - composite_score.mean()) / composite_score.std()
```

#### 四、关键代码解析与注意事项

1. ​**因子命名与解释**​  
    需结合载荷矩阵对因子进行语义化命名（网页6、8强调）：
    
    - 控制力维度可能对应"日常生活自主性因子"（B4_1-B4_11高载荷）
    - 社会参与维度可能对应"社会活动参与度因子"（D15系列指标高载荷）
2. ​**权重合理性验证**​
    
    - 对比熵权法或主成分分析法结果（网页1、7建议组合赋权）
    - 检查因子载荷是否>0.5（网页8要求载荷显著）
3. ​**特殊数据处理**​
    
    - 对"无法回答(9)"需作为缺失值处理（您已预处理）
    - 逆向指标（如E2_2孤单感）需反向计分后再标准化

#### 五、结果输出与应用示例

1. ​**输出格式建议**​
    
    python
    
    ```python
    import pandas as pd
    result_df = pd.DataFrame({
        '控制力得分': factor_scores[:,0],
        '社会参与得分': factor_scores[:,1],
        '愉悦感得分': factor_scores[:,2],
        '综合得分': final_score
    })
    result_df.to_excel('精神生活质量评估结果.xlsx')
    ```
    
2. ​**结果解读方向**​
    
    - 综合得分越高表示精神生活质量越好
    - 分维度得分可定位个体弱势领域（如控制力得分低需关注生活自理能力）