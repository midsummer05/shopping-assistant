const { createApp, computed, ref } = Vue;

const products = [
  {
    id: 1,
    name: "AirBeat Pro 降噪耳机",
    category: "数码",
    platform: "京东",
    listPrice: 1299,
    coupon: 220,
    rating: 4.8,
    delivery: "次日达",
    freeShipping: true,
    priceProtection: true,
    badge: "低价稳定",
    desc: "主动降噪、双设备连接，适合通勤和办公室。",
    gradient: "linear-gradient(135deg, #cfe7df, #f3d8a8)",
  },
  {
    id: 2,
    name: "AirBeat Pro 降噪耳机",
    category: "数码",
    platform: "天猫",
    listPrice: 1199,
    coupon: 120,
    rating: 4.7,
    delivery: "48小时发货",
    freeShipping: true,
    priceProtection: false,
    badge: "券后好价",
    desc: "官方旗舰店发货，赠保护套和一年质保。",
    gradient: "linear-gradient(135deg, #dce7ff, #f5c2b3)",
  },
  {
    id: 3,
    name: "Moka X1 半自动咖啡机",
    category: "家电",
    platform: "拼多多",
    listPrice: 2499,
    coupon: 480,
    rating: 4.5,
    delivery: "包邮",
    freeShipping: true,
    priceProtection: false,
    badge: "补贴价",
    desc: "15Bar 压力萃取，带奶泡管，适合入门家用。",
    gradient: "linear-gradient(135deg, #f2c6a0, #c7d7bd)",
  },
  {
    id: 4,
    name: "Moka X1 半自动咖啡机",
    category: "家电",
    platform: "京东",
    listPrice: 2699,
    coupon: 360,
    rating: 4.9,
    delivery: "次日达",
    freeShipping: true,
    priceProtection: true,
    badge: "服务优先",
    desc: "支持上门换新和 30 天价保，售后体验更稳。",
    gradient: "linear-gradient(135deg, #b8d7cc, #f0d27a)",
  },
  {
    id: 5,
    name: "北境鹅绒保暖羽绒服",
    category: "服饰",
    platform: "唯品会",
    listPrice: 1599,
    coupon: 520,
    rating: 4.6,
    delivery: "3天送达",
    freeShipping: false,
    priceProtection: true,
    badge: "折扣深",
    desc: "700 蓬鹅绒，经典短款版型，适合冬季通勤。",
    gradient: "linear-gradient(135deg, #d9e4d1, #bac8d9)",
  },
  {
    id: 6,
    name: "城市通勤真皮双肩包",
    category: "服饰",
    platform: "天猫",
    listPrice: 899,
    coupon: 180,
    rating: 4.4,
    delivery: "包邮",
    freeShipping: true,
    priceProtection: true,
    badge: "通勤款",
    desc: "独立电脑仓和防泼水皮面，容量适合日常出行。",
    gradient: "linear-gradient(135deg, #f3ddb1, #b9d6d2)",
  },
  {
    id: 7,
    name: "牧野全价冻干猫粮 5kg",
    category: "宠物",
    platform: "京东",
    listPrice: 459,
    coupon: 80,
    rating: 4.8,
    delivery: "次日达",
    freeShipping: true,
    priceProtection: true,
    badge: "囤货价",
    desc: "高蛋白配方，近期价格波动小，适合周期购买。",
    gradient: "linear-gradient(135deg, #e3d6b8, #c0dfc8)",
  },
  {
    id: 8,
    name: "牧野全价冻干猫粮 5kg",
    category: "宠物",
    platform: "淘宝",
    listPrice: 429,
    coupon: 55,
    rating: 4.3,
    delivery: "普通快递",
    freeShipping: false,
    priceProtection: false,
    badge: "低标价",
    desc: "店铺活动价较低，但配送和售后确定性一般。",
    gradient: "linear-gradient(135deg, #f3c7ad, #d3ded1)",
  },
];

products.forEach((product) => {
  product.finalPrice = product.listPrice - product.coupon;
  const priceScore = Math.max(0, 100 - product.finalPrice / 90);
  const serviceScore = product.priceProtection ? 8 : 0;
  const shippingScore = product.freeShipping ? 6 : 0;
  product.score = Math.round(priceScore * 0.45 + product.rating * 10 * 0.45 + serviceScore + shippingScore);
  product.reason = `${product.platform} 的综合分最高：到手价 ¥${product.finalPrice}，评分 ${product.rating}，${product.priceProtection ? "支持价保" : "价格更激进"}。`;
});

createApp({
  setup() {
    const query = ref("");
    const maxBudget = ref(3500);
    const activeCategory = ref("全部");
    const selectedPlatforms = ref(["京东", "天猫", "拼多多", "唯品会", "淘宝"]);
    const freeShippingOnly = ref(false);
    const priceProtectionOnly = ref(false);
    const sortBy = ref("score");

    const categories = ["全部", ...new Set(products.map((product) => product.category))];
    const platforms = [...new Set(products.map((product) => product.platform))];
    const sortOptions = [
      { label: "综合推荐", value: "score" },
      { label: "到手价", value: "price" },
      { label: "评分", value: "rating" },
    ];

    const filteredProducts = computed(() => {
      const keyword = query.value.toLowerCase();
      return products.filter((product) => {
        const textMatch =
          !keyword ||
          product.name.toLowerCase().includes(keyword) ||
          product.desc.toLowerCase().includes(keyword) ||
          product.category.toLowerCase().includes(keyword);
        const categoryMatch = activeCategory.value === "全部" || product.category === activeCategory.value;
        const platformMatch = selectedPlatforms.value.includes(product.platform);
        const budgetMatch = product.finalPrice <= maxBudget.value;
        const shippingMatch = !freeShippingOnly.value || product.freeShipping;
        const protectionMatch = !priceProtectionOnly.value || product.priceProtection;
        return textMatch && categoryMatch && platformMatch && budgetMatch && shippingMatch && protectionMatch;
      });
    });

    const sortedProducts = computed(() => {
      return [...filteredProducts.value].sort((a, b) => {
        if (sortBy.value === "price") return a.finalPrice - b.finalPrice;
        if (sortBy.value === "rating") return b.rating - a.rating;
        return b.score - a.score;
      });
    });

    const bestPick = computed(() => sortedProducts.value[0]);

    const lowestPriceText = computed(() => {
      if (!filteredProducts.value.length) return "-";
      return `¥${Math.min(...filteredProducts.value.map((product) => product.finalPrice))}`;
    });

    const averageRating = computed(() => {
      if (!filteredProducts.value.length) return "-";
      const total = filteredProducts.value.reduce((sum, product) => sum + product.rating, 0);
      return (total / filteredProducts.value.length).toFixed(1);
    });

    const activeCategoryLabel = computed(() => {
      if (activeCategory.value === "全部") return "全品类比价看板";
      return `${activeCategory.value}比价看板`;
    });

    function togglePlatform(platform) {
      if (selectedPlatforms.value.includes(platform)) {
        selectedPlatforms.value = selectedPlatforms.value.filter((item) => item !== platform);
      } else {
        selectedPlatforms.value = [...selectedPlatforms.value, platform];
      }
    }

    return {
      activeCategory,
      activeCategoryLabel,
      averageRating,
      bestPick,
      categories,
      filteredProducts,
      freeShippingOnly,
      lowestPriceText,
      maxBudget,
      platforms,
      priceProtectionOnly,
      query,
      selectedPlatforms,
      sortBy,
      sortOptions,
      sortedProducts,
      togglePlatform,
    };
  },
}).mount("#app");
