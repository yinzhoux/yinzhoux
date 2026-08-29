import type { Article } from "../types";

export const articles: Article[] = [
  {
    id: "vae-intro",
    title: "VAE 到底在做什么：从自编码器到变分自编码器",
    hook: "普通自编码器只会“压缩—还原”，VAE 多做了一件事：让隐空间变得可采样、可生成。",
    topic: "generative",
    tags: ["VAE", "生成模型", "隐变量"],
    readMinutes: 4,
    likes: 328,
    body: `
### 来龙去脉

普通的**自编码器 (AutoEncoder)** 用编码器 $f$ 把输入压成一个向量 $z$，再用解码器 $g$ 还原回来，训练目标就是让 $g(f(x))\\approx x$。它擅长压缩，却不擅长**生成**——因为隐空间里“哪些 $z$ 是合法的”完全没有约束，你随手采一个 $z$ 解码出来往往是噪声。

VAE 的核心改动只有一句话：**不再把 $x$ 编码成一个点，而是编码成一个分布**。编码器输出一个高斯分布 $q_\\phi(z\\mid x)=\\mathcal N(\\mu_\\phi(x),\\ \\sigma_\\phi^2(x))$，我们从中采样 $z$ 再解码。同时要求这些后验分布整体上贴近一个简单先验 $p(z)=\\mathcal N(0, I)$。

### 目标函数

VAE 最大化每个样本的对数似然的下界，也就是 **ELBO**：

$$\\log p_\\theta(x)\\ \\ge\\ \\underbrace{\\mathbb E_{q_\\phi(z\\mid x)}\\big[\\log p_\\theta(x\\mid z)\\big]}_{\\text{重建项}}\\ -\\ \\underbrace{\\mathrm{KL}\\big(q_\\phi(z\\mid x)\\,\\|\\,p(z)\\big)}_{\\text{正则项}}$$

两项各司其职：

- **重建项**：解码出来要像原图，保证信息没丢。
- **KL 正则项**：把每个样本的后验往标准正态“收拢”，于是隐空间被填满、没有空洞，你从 $\\mathcal N(0,I)$ 随便采一个 $z$ 都能解码出合理样本。这正是“可生成”的来源。

### 为什么能训练：重参数化

从 $q_\\phi(z\\mid x)$ 采样这一步是随机的，无法直接反传梯度。VAE 用**重参数化技巧**把随机性挪到外面：$z=\\mu_\\phi(x)+\\sigma_\\phi(x)\\odot\\epsilon,\\ \\epsilon\\sim\\mathcal N(0,I)$，梯度就能顺着 $\\mu,\\sigma$ 流回编码器。

### 后续工作

- **β-VAE**：给 KL 项加权重，换取更“解耦”的隐表示。
- **VQ-VAE**：把连续隐空间换成离散码本，是后来图像/音频生成的基石。
- **扩散模型**：可看作把 VAE 的“一步编码解码”拆成上百步的层级隐变量模型。
`.trim(),
    furtherReading: [
      { label: "变分推断与 ELBO", note: "上面那条不等式是怎么来的" },
      { label: "重参数化技巧", note: "为什么采样也能求导" },
      { label: "β-VAE 与解耦表示", note: "给 KL 加权重会发生什么" },
    ],
  },
  {
    id: "elbo",
    title: "变分推断与 ELBO：把“求后验”变成“做优化”",
    hook: "真实后验算不出来，那就找一个好算的分布去逼近它——变分推断的全部精神。",
    topic: "variational",
    tags: ["变分推断", "ELBO", "贝叶斯"],
    readMinutes: 5,
    likes: 274,
    body: `
### 问题从哪来

带隐变量的模型里，我们想要后验 $p(z\\mid x)=\\dfrac{p(x\\mid z)p(z)}{p(x)}$。分母 $p(x)=\\int p(x\\mid z)p(z)\\,dz$ 通常是一个**高维、算不动的积分**，所以后验拿不到解析解。

**变分推断 (Variational Inference)** 的思路：与其精确求 $p(z\\mid x)$，不如在一族简单分布 $q_\\phi(z)$ 里，找一个最接近它的，用 KL 散度衡量“接近”：

$$\\min_{\\phi}\\ \\mathrm{KL}\\big(q_\\phi(z)\\,\\|\\,p(z\\mid x)\\big).$$

### ELBO 是怎么冒出来的

上式里仍然含有算不动的 $p(z\\mid x)$。把 KL 展开并利用 $p(z\\mid x)=p(x,z)/p(x)$：

$$\\mathrm{KL}\\big(q_\\phi\\,\\|\\,p(z\\mid x)\\big)=\\log p(x)-\\underbrace{\\mathbb E_{q_\\phi}\\!\\left[\\log\\frac{p(x,z)}{q_\\phi(z)}\\right]}_{\\mathcal L(\\phi)\\,=\\,\\text{ELBO}}.$$

移项得到关键恒等式：

$$\\log p(x)=\\mathcal L(\\phi)+\\mathrm{KL}\\big(q_\\phi\\,\\|\\,p(z\\mid x)\\big).$$

因为 KL $\\ge 0$，所以 $\\mathcal L(\\phi)\\le \\log p(x)$——这就是 **证据下界 (Evidence Lower BOund)** 名字的由来。

### 一石二鸟

对固定的 $x$，$\\log p(x)$ 是常数。于是**最大化 ELBO** 等价于**最小化 $q$ 到真实后验的 KL**。我们把“逼近后验”这个推断问题，悄悄变成了一个**可以用梯度下降做的优化问题**。

把 ELBO 再拆一下，就是你在 VAE 里看到的那个形式：

$$\\mathcal L=\\mathbb E_{q_\\phi}[\\log p(x\\mid z)]-\\mathrm{KL}\\big(q_\\phi(z)\\,\\|\\,p(z)\\big).$$

### 一个要留意的坑

这里用的是 $\\mathrm{KL}(q\\|p)$（reverse KL），它倾向于**mode-seeking**：$q$ 会去覆盖真实后验的某一个峰，而不是摊开覆盖全部。这也是变分推断有时会低估后验方差的原因。
`.trim(),
    furtherReading: [
      { label: "KL 散度到底在度量什么", note: "reverse / forward KL 的区别" },
      { label: "VAE 原理", note: "ELBO 在生成模型里的落地" },
    ],
  },
  {
    id: "reparam",
    title: "重参数化技巧：让“采样”也能求导",
    hook: "随机采样会切断梯度。把随机性搬到网络之外，梯度就能穿过采样这一步。",
    topic: "variational",
    tags: ["重参数化", "梯度估计", "VAE"],
    readMinutes: 3,
    likes: 201,
    body: `
### 卡在哪里

我们要对 $\\mathbb E_{q_\\phi(z)}[f(z)]$ 关于参数 $\\phi$ 求梯度。但 $z\\sim q_\\phi$ 这一步是**采样**，它不是一个可微的确定性运算，梯度没法直接反传。

### 关键一招

如果 $q_\\phi$ 是高斯，把采样写成“确定性变换 + 与参数无关的噪声”：

$$z=\\mu_\\phi+\\sigma_\\phi\\odot\\epsilon,\\qquad \\epsilon\\sim\\mathcal N(0,I).$$

现在随机性全都在 $\\epsilon$ 上，而 $\\epsilon$ 与 $\\phi$ 无关。期望就能换成对 $\\epsilon$ 的期望：

$$\\nabla_\\phi\\,\\mathbb E_{q_\\phi}[f(z)]=\\mathbb E_{\\epsilon}\\big[\\nabla_\\phi f(\\mu_\\phi+\\sigma_\\phi\\odot\\epsilon)\\big].$$

梯度可以顺着 $\\mu_\\phi,\\sigma_\\phi$ 一路反传，用一两个样本做蒙特卡洛估计就够了。

### 为什么比 score function 好

另一种通用做法是 **REINFORCE / score function 估计**：

$$\\nabla_\\phi\\,\\mathbb E_{q_\\phi}[f(z)]=\\mathbb E_{q_\\phi}\\big[f(z)\\,\\nabla_\\phi\\log q_\\phi(z)\\big].$$

它不要求 $f$ 可微，适用面更广，但**方差通常大得多**。重参数化因为让梯度信息直接穿过 $f$，方差小、训练稳，这也是 VAE 能顺利端到端训练的关键。

### 界限

重参数化要求隐变量**连续且可做这种变换**。碰到离散隐变量就得换招，比如 Gumbel-Softmax 用连续松弛来近似离散采样。
`.trim(),
    furtherReading: [
      { label: "VAE 原理", note: "重参数化在 VAE 训练里的位置" },
      { label: "变分推断与 ELBO", note: "我们到底在对什么求期望" },
    ],
  },
  {
    id: "kl-divergence",
    title: "KL 散度到底在度量什么",
    hook: "它不是距离，而是“用错分布编码要多付多少比特”。方向不同，脾气也不同。",
    topic: "theory",
    tags: ["KL 散度", "信息论", "交叉熵"],
    readMinutes: 4,
    likes: 189,
    body: `
### 一个信息论直觉

$$\\mathrm{KL}(p\\,\\|\\,q)=\\mathbb E_{x\\sim p}\\!\\left[\\log\\frac{p(x)}{q(x)}\\right]=\\underbrace{H(p,q)}_{\\text{交叉熵}}-\\underbrace{H(p)}_{\\text{熵}}.$$

含义是：真实分布是 $p$，你却拿 $q$ 去设计编码，平均每个符号要**多付的比特数**。当 $q=p$ 时取 $0$；否则严格大于 $0$。

### 它不是距离

KL **不对称** 且**不满足三角不等式**：$\\mathrm{KL}(p\\|q)\\ne\\mathrm{KL}(q\\|p)$。所以谈 KL 一定要问清楚方向。

- **Forward KL** $\\mathrm{KL}(p\\|q)$：在 $p$ 有质量的地方，$q$ 不能为 $0$，否则被积项爆炸。结果是 $q$ 倾向于**覆盖 $p$ 的所有峰**（mean-seeking / mass-covering）。
- **Reverse KL** $\\mathrm{KL}(q\\|p)$：只在 $q$ 有质量的地方计代价，$q$ 会**缩到 $p$ 的某一个峰**上（mode-seeking）。

### 和训练目标的关系

- **最大似然**等价于最小化 forward KL $\\mathrm{KL}(p_{\\text{data}}\\|p_\\theta)$——所以极大似然训练的模型倾向于“覆盖全部数据模式”，有时会生成模糊的平均样本。
- **变分推断**最小化 reverse KL $\\mathrm{KL}(q_\\phi\\|p)$——所以近似后验容易偏窄、低估方差。

记住这条：**你选了哪个方向的 KL，就选择了模型犯错时偏向哪一边。**
`.trim(),
    furtherReading: [
      { label: "最大似然与交叉熵", note: "为什么最小化交叉熵就是最大似然" },
      { label: "变分推断与 ELBO", note: "reverse KL 带来的偏差" },
    ],
  },
  {
    id: "diffusion",
    title: "扩散模型：把 VAE 的“一步”拆成很多步",
    hook: "前向一点点加噪，直到变成纯噪声；反向学着一点点去噪。生成就是把这条路倒着走。",
    topic: "generative",
    tags: ["扩散模型", "DDPM", "生成模型"],
    readMinutes: 5,
    likes: 356,
    body: `
### 两个方向

**前向过程**是固定的、不含参数的：给干净数据 $x_0$ 逐步加高斯噪声，

$$q(x_t\\mid x_{t-1})=\\mathcal N\\!\\big(\\sqrt{1-\\beta_t}\\,x_{t-1},\\ \\beta_t I\\big),$$

$T$ 步之后 $x_T$ 近似标准正态。一个好用的性质是可以**一步跳到任意 $t$**：

$$x_t=\\sqrt{\\bar\\alpha_t}\\,x_0+\\sqrt{1-\\bar\\alpha_t}\\,\\epsilon,\\qquad \\bar\\alpha_t=\\prod_{s\\le t}(1-\\beta_s).$$

**反向过程**才是我们要学的：一个网络 $p_\\theta(x_{t-1}\\mid x_t)$ 学着去噪。

### 目标其实还是 ELBO

扩散模型可以看成一个**层级隐变量模型**，隐变量就是 $x_1,\\dots,x_T$。它同样在优化一个变分下界（ELBO）。DDPM 把这个下界化简后，训练目标惊人地简单——**预测被加进去的噪声**：

$$\\mathcal L_{\\text{simple}}=\\mathbb E_{x_0,\\epsilon,t}\\Big[\\big\\|\\,\\epsilon-\\epsilon_\\theta(x_t,\\,t)\\,\\big\\|^2\\Big].$$

就是一个 MSE 回归：网络看着带噪的 $x_t$ 和步数 $t$，把噪声 $\\epsilon$ 猜出来。

### 和 VAE 的关系

- VAE：**一步**从 $x$ 编码到 $z$，再一步解码。编码器要学。
- 扩散：把编码换成**固定的多步加噪**（不用学），把力气全花在反向去噪上。

用很多小步替代一大步，让每一步都简单、可学，这是扩散生成质量高的重要原因。代价是采样要跑很多步——后来的 DDIM、蒸馏等工作就是在**减少步数**上做文章。
`.trim(),
    furtherReading: [
      { label: "VAE 原理", note: "对比“一步”与“多步”隐变量模型" },
      { label: "变分推断与 ELBO", note: "扩散训练目标的理论根子" },
    ],
  },
  {
    id: "self-attention",
    title: "自注意力：一次搞懂 Q、K、V",
    hook: "每个词都去问所有词“我该关注你多少”，答案就是一张注意力权重表。",
    topic: "transformer",
    tags: ["自注意力", "Transformer", "QKV"],
    readMinutes: 4,
    likes: 412,
    body: `
### 一句话直觉

自注意力是一次**基于内容的软检索**。每个位置生成三样东西：**Query（我在找什么）**、**Key（我能被什么匹配到）**、**Value（我能提供的信息）**。用 Query 和所有 Key 算相似度，得到权重，再对 Value 加权求和。

### 公式

$$\\mathrm{Attention}(Q,K,V)=\\mathrm{softmax}\\!\\left(\\frac{QK^\\top}{\\sqrt{d_k}}\\right)V.$$

- $QK^\\top$：每个 Query 和每个 Key 的点积相似度，得到 $n\\times n$ 的分数矩阵。
- 除以 $\\sqrt{d_k}$：维度越高点积越大，缩放一下防止 softmax 进入梯度极小的饱和区。
- softmax 按行归一化成权重，再乘 $V$ 做加权汇聚。

### 为什么强

- **全局感受野**：任意两个位置一步直连，长距离依赖不再靠层层传递。
- **可并行**：不像 RNN 要按时间一步步走，整段序列一次矩阵乘搞定。

### 代价与后续

朴素注意力是 $O(n^2)$ 的时间和显存，序列一长就吃紧。后续大量工作围绕这点：稀疏注意力、线性注意力，以及工程上的 **FlashAttention**（不近似，靠分块和重计算把显存降下来、速度提上去）。
`.trim(),
    furtherReading: [
      { label: "为什么用 LayerNorm", note: "Transformer 里的另一块基石" },
    ],
  },
  {
    id: "layernorm",
    title: "为什么 Transformer 用 LayerNorm 而不是 BatchNorm",
    hook: "一个沿 batch 归一，一个沿特征归一。序列模型偏偏受不了前者。",
    topic: "transformer",
    tags: ["LayerNorm", "归一化", "Transformer"],
    readMinutes: 3,
    likes: 168,
    body: `
### 差别就在“沿哪个轴统计”

- **BatchNorm**：对每个特征通道，**跨 batch 内所有样本**统计均值方差。
- **LayerNorm**：对**每个样本自己的特征向量**统计均值方差，和 batch 里别人无关：

$$\\mathrm{LN}(x)=\\gamma\\odot\\frac{x-\\mu}{\\sqrt{\\sigma^2+\\epsilon}}+\\beta,\\quad \\mu,\\sigma^2\\ \\text{在特征维上算}.$$

### 为什么序列模型偏爱 LayerNorm

- **变长序列 + 小 batch**：NLP 里句子长度不一、batch 常常不大，BatchNorm 的统计量抖动剧烈、不可靠。
- **训练/推理不一致**：BatchNorm 推理时用滑动平均的全局统计，自回归逐 token 生成时很容易和训练分布对不上。
- **样本间不应互相干扰**：BatchNorm 让一个样本的归一化依赖同 batch 的其他样本，对序列建模是额外噪声。LayerNorm 每个 token 自给自足，天然规避。

### 一个实践细节

早期 Transformer 用 **Post-LN**（残差之后再归一），深层时训练不稳、要小心调 warmup。后来主流转向 **Pre-LN**（归一化放进残差分支之前），梯度更稳、更容易训深，如今大模型基本都用它。
`.trim(),
    furtherReading: [
      { label: "自注意力", note: "LayerNorm 通常就夹在注意力和 FFN 前后" },
    ],
  },
  {
    id: "infonce",
    title: "对比学习与 InfoNCE：拉近正样本、推开负样本",
    hook: "不给标签，也能学到好表示——只要告诉模型“谁和谁是一对”。",
    topic: "representation",
    tags: ["对比学习", "InfoNCE", "自监督"],
    readMinutes: 4,
    likes: 233,
    body: `
### 任务设定

自监督对比学习不需要人工标签。对一张图做两次不同增广，得到一对**正样本**；同 batch 里其他图都当**负样本**。目标：正样本对在表示空间里靠近，负样本推远。

### InfoNCE 目标

对锚点 $q$、它的正样本 $k^+$、以及负样本集合 $\\{k^-\\}$：

$$\\mathcal L=-\\log\\frac{\\exp(\\mathrm{sim}(q,k^+)/\\tau)}{\\exp(\\mathrm{sim}(q,k^+)/\\tau)+\\sum_{k^-}\\exp(\\mathrm{sim}(q,k^-)/\\tau)}.$$

它其实就是一个 **($N{+}1$) 类的 softmax 分类**：在一堆候选里把正样本认出来。$\\mathrm{sim}$ 常用余弦相似度，$\\tau$ 是温度。

### 两个关键旋钮

- **温度 $\\tau$**：越小，损失越关注最难的负样本（对比越“尖锐”），但过小会不稳。
- **负样本数量**：理论上 InfoNCE 是互信息 $I(q;k^+)$ 的一个下界，负样本越多这个界越紧、表示通常越好。MoCo 用队列/动量编码器来“变相”扩大负样本数，正是这个道理。

### 后续

SimCLR 靠大 batch 提供负样本；MoCo 用动量队列；**BYOL / SimSiam** 更进一步说明——**没有负样本**也能不塌缩，只要用停梯度和预测头等技巧。这条线把“要不要负样本”这个问题反复翻炒。
`.trim(),
    furtherReading: [
      { label: "KL 散度", note: "互信息与 KL 的关系" },
    ],
  },
  {
    id: "beta-vae",
    title: "β-VAE 与解耦表示：一个超参数的取舍",
    hook: "把 KL 项放大 β 倍，隐变量更“各管一件事”，但重建会变糊。",
    topic: "representation",
    tags: ["β-VAE", "解耦", "隐表示"],
    readMinutes: 3,
    likes: 147,
    body: `
### 只改一个系数

β-VAE 在 ELBO 的 KL 项前加一个权重 $\\beta$：

$$\\mathcal L_\\beta=\\mathbb E_{q_\\phi(z\\mid x)}[\\log p_\\theta(x\\mid z)]-\\beta\\,\\mathrm{KL}\\big(q_\\phi(z\\mid x)\\,\\|\\,p(z)\\big).$$

$\\beta=1$ 就是普通 VAE。$\\beta>1$ 时，模型被更强地逼着让后验贴近各向同性的先验 $\\mathcal N(0,I)$。

### 为什么会“解耦”

先验各维独立。把 KL 压得更狠，等于施加更强的**信息瓶颈**：隐空间容量有限，模型只好把有限的编码预算，分配给数据里最主要、彼此独立的变化因素（比如物体大小、方位、颜色），让不同维度尽量各管一件事。

### 代价

信息瓶颈收得越紧，能塞回解码器的细节就越少，**重建越模糊**。所以 β 是一根“解耦程度 ↔ 重建保真度”的滑杆。

### 一点理论视角

后来的工作（如 β-TCVAE）把 KL 拆开，指出真正促进解耦的是其中的 **Total Correlation** 项——也就是各隐维之间的统计依赖。直接惩罚这一项，比笼统地放大整个 KL 更对症。
`.trim(),
    furtherReading: [
      { label: "VAE 原理", note: "β=1 时的原始形式" },
      { label: "变分推断与 ELBO", note: "KL 项到底约束了什么" },
    ],
  },
  {
    id: "mle-ce",
    title: "最大似然与交叉熵，其实是一回事",
    hook: "你在分类任务里最小化的交叉熵，本质就是在做最大似然估计。",
    topic: "optimization",
    tags: ["最大似然", "交叉熵", "损失函数"],
    readMinutes: 3,
    likes: 176,
    body: `
### 从最大似然出发

给定数据 $\\{x_i,y_i\\}$，最大似然要让模型分配给真实标签的概率最大：

$$\\max_\\theta\\ \\prod_i p_\\theta(y_i\\mid x_i)\\ \\Longleftrightarrow\\ \\min_\\theta\\ -\\sum_i\\log p_\\theta(y_i\\mid x_i).$$

右边这个**负对数似然 (NLL)**，逐样本展开就是**交叉熵**：把真实标签写成 one-hot $y$，模型输出为 $\\hat p$，

$$-\\sum_c y_c\\log\\hat p_c.$$

所以“最小化交叉熵”和“最大化似然”是同一件事的两种说法。

### 和 KL 的联系

再往上一层，最小化交叉熵等价于最小化 forward KL：

$$\\min_\\theta\\ \\mathrm{KL}\\big(p_{\\text{data}}\\,\\|\\,p_\\theta\\big)=\\min_\\theta\\ \\underbrace{H(p_{\\text{data}},p_\\theta)}_{\\text{交叉熵}}-\\underbrace{H(p_{\\text{data}})}_{\\text{与}\\ \\theta\\ \\text{无关}}.$$

因为数据熵是常数，优化交叉熵就是在把模型分布往数据分布上拉。

### 一个实用推论

用了 forward KL，模型倾向**覆盖数据的所有模式**（mass-covering）。这解释了为什么纯最大似然的生成模型有时会生成“平均、模糊”的样本——它宁可摊开也不愿漏掉某个模式。
`.trim(),
    furtherReading: [
      { label: "KL 散度", note: "forward KL 的 mass-covering 脾气" },
    ],
  },
];
