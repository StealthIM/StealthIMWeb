import ace from 'ace-builds';

const cssText = `
/* Ace编辑器主主题的行号区域样式 */
.ace-maintheme .ace_gutter {
  background: var(--el-card-bg-color); /* 背景颜色 */
  color: var(--el-text-color-regular); /* 文本颜色 */
  transition: background-color 0.3s ease-in-out; /* 背景颜色过渡效果 */
}

/* Ace编辑器主主题的打印边距样式 */
.ace-maintheme .ace_print-margin {
  width: 1px; /* 宽度 */
  background: var(--el-card-bg-color); /* 背景颜色 */
  transition: background-color 0.3s ease-in-out; /* 背景颜色过渡效果 */
}

/* Ace编辑器主主题的整体样式 */
.ace-maintheme {
  background-color: var(--el-card-bg-color); /* 背景颜色 */
  color: var(--el-text-color-primary); /* 文本颜色 */
  transition: background-color 0.3s ease-in-out; /* 背景颜色过渡效果 */
}

/* Ace编辑器主主题的光标样式 */
.ace-maintheme .ace_cursor {
  color: var(--el-color-primary); /* 光标颜色 */
  transition: background-color 0.3s ease-in-out; /* 背景颜色过渡效果 */
}

/* Ace编辑器主主题中标记层选区的样式 */
.ace-maintheme .ace_marker-layer .ace_selection {
  background: var(--el-border-color); /* 选区背景颜色 */
  transition: background-color 0.3s ease-in-out; /* 背景颜色过渡效果 */
}

/* Ace编辑器主主题中标记层括号匹配高亮样式 */
.ace-maintheme .ace_marker-layer .ace_bracket {
  margin: -1px 0 0 -1px; /* 外边距 */
  border: 1px solid var(--el-border-color); /* 边框样式 */
  transition: background-color 0.3s ease-in-out; /* 背景颜色过渡效果 */
}

/* Ace编辑器主主题中标记层活动行的样式 */
.ace-maintheme .ace_marker-layer .ace_active-line {
  background: var(--el-card-bg-color); /* 活动行背景颜色 */
  transition: background-color 0.3s ease-in-out; /* 背景颜色过渡效果 */
}

/* Ace编辑器主主题行号区域中活动行的样式 */
.ace-maintheme .ace_gutter-active-line {
  background-color: var(--el-bg-color); /* 活动行号背景颜色 */
  transition: background-color 0.3s ease-in-out; /* 背景颜色过渡效果 */
}

/* Ace编辑器主主题中标记层被选中单词的样式 */
.ace-maintheme .ace_marker-layer .ace_selected-word {
  border: 1px solid var(--el-border-color); /* 选中单词边框 */
  transition: background-color 0.3s ease-in-out; /* 背景颜色过渡效果 */
}

/* Ace编辑器主主题中不可见字符（如空格、Tab）的样式 */
.ace-maintheme .ace_invisible {
  color: var(--el-text-color-regular); /* 不可见字符颜色 */
  transition: background-color 0.3s ease-in-out; /* 背景颜色过渡效果 */
}

/* Ace编辑器主主题中标签实体、关键字、元标签和存储修饰符的颜色 */
.ace-maintheme .ace_entity.ace_name.ace_tag,
.ace-maintheme .ace_keyword,
.ace-maintheme .ace_meta.ace_tag,
.ace-maintheme .ace_storage {
  color: var(--el-color-primary); /* 颜色 */
  transition: background-color 0.3s ease-in-out; /* 背景颜色过渡效果 */
}

/* Ace编辑器主主题中标点符号和标签标点符号的颜色 */
.ace-maintheme .ace_punctuation,
.ace-maintheme .ace_punctuation.ace_tag {
  color: var(--el-color-primary);  /* 颜色 */
  transition: background-color 0.3s ease-in-out; /* 背景颜色过渡效果 */
}

/* Ace编辑器主主题中字符常量、语言常量、数字常量和其他常量的颜色 */
.ace-maintheme .ace_constant.ace_character,
.ace-maintheme .ace_constant.ace_language,
.ace-maintheme .ace_constant.ace_numeric,
.ace-maintheme .ace_constant.ace_other {
  color: var(--el-color-success); /* 颜色 */
  transition: background-color 0.3s ease-in-out; /* 背景颜色过渡效果 */
}

/* Ace编辑器主主题中无效代码的样式 */
.ace-maintheme .ace_invalid {
  color: var(--el-text-color-primary); /* 文本颜色 */
  background-color: var(--el-color-danger); /* 背景颜色 */
  transition: background-color 0.3s ease-in-out; /* 背景颜色过渡效果 */
}

/* Ace编辑器主主题中已废弃的无效代码的样式 */
.ace-maintheme .ace_invalid.ace_deprecated {
  color: var(--el-text-color-primary); /* 文本颜色 */
  background-color: var(--el-color-danger); /* 背景颜色 */
  transition: background-color 0.3s ease-in-out; /* 背景颜色过渡效果 */
}

/* Ace编辑器主主题中支持库常量和函数的颜色 */
.ace-maintheme .ace_support.ace_constant,
.ace-maintheme .ace_support.ace_function {
  color: var(--el-color-warning); /* 颜色 */
  transition: background-color 0.3s ease-in-out; /* 背景颜色过渡效果 */
}

/* Ace编辑器主主题中代码折叠区域的样式 */
.ace-maintheme .ace_fold {
  background-color: #A6E22E; /* 背景颜色 */
  border-color: #F8F8F2; /* 边框颜色 */
  transition: background-color 0.3s ease-in-out; /* 背景颜色过渡效果 */
}

/* Ace编辑器主主题中存储类型、支持库类和支持库类型的样式 */
.ace-maintheme .ace_storage.ace_type,
.ace-maintheme .ace_support.ace_class,
.ace-maintheme .ace_support.ace_type {
  font-style: italic; /* 字体样式：斜体 */
  color: var(--el-color-success); /* 颜色 */
  transition: background-color 0.3s ease-in-out; /* 背景颜色过渡效果 */
}

/* Ace编辑器主主题中函数名、其他实体、属性名和变量的颜色 */
.ace-maintheme .ace_entity.ace_name.ace_function,
.ace-maintheme .ace_entity.ace_other,
.ace-maintheme .ace_entity.ace_other.ace_attribute-name,
.ace-maintheme .ace_variable {
  color: var(--el-color-primary); /* 颜色 */
  transition: background-color 0.3s ease-in-out; /* 背景颜色过渡效果 */
}

/* Ace编辑器主主题中函数参数的样式 */
.ace-maintheme .ace_variable.ace_parameter {
  font-style: italic; /* 字体样式：斜体 */
  color: var(--el-color-info); /* 颜色 */
  transition: background-color 0.3s ease-in-out; /* 背景颜色过渡效果 */
}

/* Ace编辑器主主题中字符串的颜色 */
.ace-maintheme .ace_string {
  color: var(--el-color-warning); /* 颜色 */
  transition: background-color 0.3s ease-in-out; /* 背景颜色过渡效果 */
}

/* Ace编辑器主主题中注释的颜色 */
.ace-maintheme .ace_comment {
  color: var(--el-color-success); /* 颜色 */
  transition: background-color 0.3s ease-in-out; /* 背景颜色过渡效果 */
}

/* Ace编辑器主主题中缩进指南线的样式 */
.ace-maintheme .ace_indent-guide {
  background: url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAACCAYAAACZgbYnAAAAEklEQVQImWPQ0FD0ZXBzd/wPAAjVAoxeSgNeAAAAAElFTkSuQmCC) right repeat-y /* 背景图片 */
}

/* Ace编辑器主主题中活动缩进指南线的样式 */
.ace-maintheme .ace_indent-guide-active {
  background: url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAACCAYAAACZgbYnAAAAEklEQVQIW2PQ1dX9zzBz5sz/ABCcBFFentLlAAAAAElFTkSuQmCC) right repeat-y; /* 背景图片 */
}

.ace-maintheme .ace_autocomplete {
  background: var(--el-bg-color); /* 活动行背景颜色 */
  border: 1px solid var(--el-border-color); /* 活动行边框 */
  border-radius: 4px; /* 活动行边框圆角 */
  transition: background-color 0.3s ease-in-out; /* 背景颜色过渡效果 */
}
`;

ace.define("ace/theme/maintheme", ["require", "exports", "module", "ace/theme/maintheme-css", "ace/lib/dom"], function (require, exports,) {
    exports.isDark = false;
    exports.cssClass = "ace-maintheme";
    exports.cssText = cssText;
    var dom = require("ace/lib/dom");
    dom.importCssString(exports.cssText, exports.cssClass, false);

});
