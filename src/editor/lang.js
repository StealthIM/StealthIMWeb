ace.define('ace/mode/markdown-lang', function (require, exports) {
    "use strict";

    var HighlightRules = require("ace/mode/markdown_highlight_rules").MarkdownHighlightRules;
    var TextMode = require("ace/mode/text").Mode;
    var JavaScriptHighlightRules = require("ace/mode/javascript_highlight_rules").JavaScriptHighlightRules;
    var PythonHighlightRules = require("ace/mode/python_highlight_rules").PythonHighlightRules;
    var GoHighlightRules = require("ace/mode/golang_highlight_rules").GoHighlightRules;
    var CppHighlightRules = require("ace/mode/c_cpp_highlight_rules").CppHighlightRules;
    var JsonHighlightRules = require("ace/mode/json_highlight_rules").JsonHighlightRules;
    var HtmlHighlightRules = require("ace/mode/html_highlight_rules").HtmlHighlightRules;

    class CustomMarkdownHighlightRules extends HighlightRules {
        constructor() {
            super();
            this.$rules = {
                "start": [
                    { token: "keyword", regex: "^#{6}\\s.*$" },
                    { token: "keyword", regex: "^#{5}\\s.*$" },
                    { token: "keyword", regex: "^#{4}\\s.*$" },
                    { token: "keyword", regex: "^#{3}\\s.*$" },
                    { token: "keyword", regex: "^#{2}\\s.*$" },
                    { token: "keyword", regex: "^#{1}\\s.*$" },
                    { token: "comment", regex: "^>.*$" },
                    { token: "constant.numeric", regex: "^\\s*(?:[*+-]|\\d+\\.)\\s+.*$" },
                    { token: "keyword.operator", regex: "^\\s*[-*_]{3,}\\s*$" },
                    { token: ["keyword", "invalid.deprecated", "keyword"], regex: "(\\*\\*\\*)(.+?)(\\*\\*\\*)" },
                    { token: ["keyword", "invalid.deprecated", "keyword"], regex: "(___)(.+?)(___)" },
                    { token: ["keyword", "keyword", "keyword"], regex: "(\\*\\*)(.+?)(\\*\\*)" },
                    { token: ["keyword", "keyword", "keyword"], regex: "(__)(.+?)(__)" },
                    { token: ["invalid.deprecated", "invalid.deprecated", "invalid.deprecated"], regex: "(\\*)(\\S.*?\\S)(\\*)" },
                    { token: ["invalid.deprecated", "invalid.deprecated", "invalid.deprecated"], regex: "(_)(\\S.*?\\S)(_)" },
                    { token: ["invalid.deprecated", "invalid.deprecated", "invalid.deprecated"], regex: "(~~)(.+?)(~~)" },
                    { token: ["string.constant", "string.constant", "string.constant"], regex: "(`)(.+?)(`)" },
                    { token: ["variable.parameter", "variable.parameter"], regex: "\\$([^\\$]+)\\]\\$([^)]+)\\$" },
                    { token: ["variable.parameter", "variable.parameter"], regex: "!\\$([^\\$]*)\\]\\$([^)]+)\\$" },
                    {
                        token: "string.constant",
                        regex: "^\\s*```(?:javascript|python|go|c|cpp|java|json|xml|html|css|sql|shell|bash|sh|text)?\\s*$",
                        next: function (_currentState, _stack, line) {
                            var lang = line.match(/^```(\\w+)?/);
                            if (lang && lang[1]) {
                                lang = lang[1];
                                var embeddedRules;
                                var embeddedPrefix = "code-" + lang + "-";
                                switch (lang) {
                                    case "javascript": embeddedRules = new JavaScriptHighlightRules(); break;
                                    case "python": embeddedRules = new PythonHighlightRules(); break;
                                    case "go": embeddedRules = new GoHighlightRules(); break;
                                    case "json": embeddedRules = new JsonHighlightRules(); break;
                                    case "c": case "cpp": embeddedRules = new CppHighlightRules(); break;
                                    case "html": embeddedRules = new HtmlHighlightRules(); break;
                                    default: return "code_block";
                                }
                                this.embed(embeddedRules, embeddedPrefix, [{
                                    token: "string.constant",
                                    regex: "^\\s*```\\s*$",
                                    next: "pop"
                                }]);
                                return embeddedPrefix + "start";
                            } else {
                                return "code_block";
                            }
                        }
                    },
                    { defaultToken: "text" }
                ],
                "code_block": [
                    { token: "string.constant", regex: "^\\s*```\\s*$", next: "start" },
                    { defaultToken: "markup.raw" }
                ]
            };
            this.normalizeRules();
        }
    }
    class Mode extends TextMode {
        constructor() {
            super();
            this.HighlightRules = CustomMarkdownHighlightRules;
            this.$id = "ace/mode/markdown-lang";
        }
    }
    exports.Mode = Mode;
});
