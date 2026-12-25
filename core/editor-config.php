<?php

/**
 * Harmony Hues主题
 *
 * @author  星语社长
 * @link  https://biibii.cn
 * @update  2024-7-6 18:00:04
 */
if (! defined('__TYPECHO_ROOT_DIR__')) {
    exit;
}
?>
<?php

//后台编辑器添加功能
function themeFields($layout)
{

    // 是否显示侧边栏
    $showSidebar = new Typecho_Widget_Helper_Form_Element_Radio(
        'showSidebar',
        array(
            '0' => _t('单栏'),
            '1' => _t('双栏'),
        ),
        '1',
        _t('侧边栏显示'),
        _t('默认双栏。选「单栏」后本页隐藏侧边栏；<b style="color:red;">整体布局为单栏时，这里选双栏也不会显示侧边栏</b>。')
    );
    $layout->addItem($showSidebar);

    // 文章类型：视频、文章、图片
    $articleType = new Typecho_Widget_Helper_Form_Element_Radio(
        'articleType',
        array(
            'post' => _t('文章'),
            // 'video' => _t('视频'), // 待开发
            'image' => _t('图片'),
        ),
        'post',
        _t('文章类型'),
        _t('文章＝常规图文卡片；图片＝首页显示为相册拼贴卡片，自动取文章内前 3 张图做预览，并显示「N 图」角标。')
    );
    $layout->addItem($articleType);

    // 文章置顶
    $articleTop = new Typecho_Widget_Helper_Form_Element_Radio(
        'articleTop',
        array(
            '0' => _t('不置顶'),
            '1' => _t('置顶'),
        ),
        '0',
        _t('文章置顶'),
        _t('置顶文章会排在列表最前并带「置顶」标记；被分类隐藏的文章不参与置顶。')
    );
    $layout->addItem($articleTop);

    $keywords = new Typecho_Widget_Helper_Form_Element_Text(
        'keywords',
        NULL,
        NULL,
        _t('SEO 关键词'),
        _t('用英文逗号分隔，例如：Typecho,Typecho主题,Typecho模板。<br />
留空时自动使用文章标签，建议 2–5 个词。')
    );
    $layout->addItem($keywords);

    $description = new Typecho_Widget_Helper_Form_Element_Textarea(
        'description',
        NULL,
        NULL,
        _t('SEO 描述'),
        _t('概括本页内容，建议 80–120 字。<br />
留空时自动截取正文片段，过短或过长都不利于搜索结果展示。')
    );
    $layout->addItem($description);

    $abstract = new Typecho_Widget_Helper_Form_Element_Textarea(
        'abstract',
        NULL,
        NULL,
        _t('自定义摘要'),
        _t('显示在首页卡片标题下方，建议 50 字以内，否则卡片内会被截断；留空时取正文开头。')
    );
    $layout->addItem($abstract);

    $thumb = new Typecho_Widget_Helper_Form_Element_Textarea(
        'thumb',
        NULL,
        NULL,
        _t('自定义缩略图'),
        _t('一行一个图片 URL，最多 3 个（图片类型会拼成相册）。<br />
留空时的取值顺序：<br />
1. 文章内第一张图；<br />
2. 外观设置中的「默认缩略图」；<br />
3. 主题自带的占位图。')
    );
    $layout->addItem($thumb);
}

/* 编辑器添加按钮及功能 */
Typecho_Plugin::factory('admin/write-post.php')->bottom = array('Editor', 'edit');
Typecho_Plugin::factory('admin/write-page.php')->bottom = array('Editor', 'edit');
class Editor
{
    public static function edit()
    {
        echo '
<link rel="stylesheet" href="' . getAssets('assets/typecho/editor/css/editor.min.css?v=' . getVersion(), false) . '"
type="text/css" media="all">';
        echo '<script src="' . getAssets('assets/typecho/editor/js/editor.min.js?v=' . getVersion(), false) . '"></script>';
    }
}
?>