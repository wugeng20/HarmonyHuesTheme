<?php

/**
 * 搜索框
 *
 * @author  星语社长
 * @link  https://biibii.cn
 * @update  2026-12-25 13:45:00
 */
if (! defined('__TYPECHO_ROOT_DIR__')) {
  exit;
}

$hhSearchLatest = array();
$hhSearchHot = array();
$hhSearchHotMax = 0;

try {
  $hhSearchDb = Typecho_Db::get();

  $hhSearchLatestRows = $hhSearchDb->fetchAll(
    $hhSearchDb->select('cid', 'title', 'slug', 'created', 'type')
      ->from('table.contents')
      ->where('type = ?', 'post')
      ->where('status = ?', 'publish')
      ->where('created < ?', $this->options->time)
      ->order('created', Typecho_Db::SORT_DESC)
      ->limit(5)
  );
  foreach ($hhSearchLatestRows as $hhSearchRow) {
    $hhSearchUrl = getPermalinkFromRow($hhSearchRow);
    if (empty($hhSearchUrl)) {
      continue;
    }
    $hhSearchLatest[] = array(
      'title' => (string) ($hhSearchRow['title'] ?? ''),
      'url'   => (string) $hhSearchUrl,
      'date'  => date('m.d', (int) ($hhSearchRow['created'] ?? 0)),
    );
  }

  if (ensureViewsColumn()) {
    $hhSearchHotRows = $hhSearchDb->fetchAll(
      $hhSearchDb->select('cid', 'title', 'slug', 'created', 'type', 'views')
        ->from('table.contents')
        ->where('type = ?', 'post')
        ->where('status = ?', 'publish')
        ->order('views', Typecho_Db::SORT_DESC)
        ->limit(5)
    );

    foreach ($hhSearchHotRows as $hhSearchHotRow) {
      $hhSearchHotMax = max($hhSearchHotMax, (int) ($hhSearchHotRow['views'] ?? 0));
    }
    foreach ($hhSearchHotRows as $hhSearchHotRow) {
      $hhSearchUrl = getPermalinkFromRow($hhSearchHotRow);
      if (empty($hhSearchUrl)) {
        continue;
      }
      $hhSearchViews = max(0, (int) ($hhSearchHotRow['views'] ?? 0));
      $hhSearchHeat = $hhSearchHotMax > 0 ? (int) round($hhSearchViews / $hhSearchHotMax * 100) : 0;
      $hhSearchHot[] = array(
        'title' => (string) ($hhSearchHotRow['title'] ?? ''),
        'url'   => (string) $hhSearchUrl,
        'views' => $hhSearchViews,
        'heat'  => max(6, min(100, $hhSearchHeat)),
      );
    }
  }
} catch (Exception $e) {
  $hhSearchLatest = array();
  $hhSearchHot = array();
}
?>
<div class="main-search">
  <div class="site-search d-flex justify-content-center">
    <div class="pop-tool-box search-box no-animation p-3 p-md-4" role="dialog" aria-modal="true"
      aria-labelledby="hh-search-title">
      <div class="hh-search-head">
        <div class="hh-search-heading mt-4 mt-md-0">
          <span class="hh-search-eyebrow">FIND YOUR NEXT READ</span>
          <h5 id="hh-search-title">搜索<span class="hh-search-dot" aria-hidden="true">.</span></h5>
          <p class="hh-search-lead">输入关键词，或从标签、最新与热门文章开始探索。</p>
        </div>
        <button type="button" id="search-close-btn" class="hh-search-close" title="关闭搜索" aria-label="关闭搜索">
          <i class="iconfont icon-guanbi" aria-hidden="true"></i>
        </button>
      </div>

      <div class="hh-search-scroll p-1 mt-2 mt-md-3">
        <form id="search" class="hh-search-form" method="post" action="<?php $this->options->siteUrl(); ?>"
          role="search">
          <input type="text" id="s" name="s" class="form-control" placeholder="<?php _e('搜索文章、标签或灵感'); ?>"
            aria-label="搜索关键词" autocomplete="off" />
          <button type="submit" class="hh-search-submit">
            <span>搜索</span>
            <i class="iconfont icon-sousuo" aria-hidden="true"></i>
          </button>
        </form>

        <section class="hh-search-section" aria-labelledby="hh-search-tags-title">
          <div class="hh-search-section-head">
            <h6 id="hh-search-tags-title">灵感标签</h6>
            <span>从话题出发</span>
          </div>
          <div class="hh-search-tags">
            <?php $this->widget('Widget_Metas_Tag_Cloud', 'ignoreZeroCount=1&limit=15')->to($tags); ?>
            <?php if ($tags->have()): ?>
              <?php while ($tags->next()): ?>
                <?php $hhSearchTagCount = (int) $tags->count; ?>
                <a class="hh-search-tag" href="<?php $tags->permalink(); ?>" rel="tag"
                  title="<?php echo $hhSearchTagCount; ?> 篇文章">
                  <span class="hh-search-tag-hash" aria-hidden="true">#</span>
                  <span class="hh-search-tag-name"><?php $tags->name(); ?></span>
                  <span class="hh-search-tag-count"><?php echo $hhSearchTagCount; ?></span>
                </a>
              <?php endwhile; ?>
            <?php else: ?>
              <p class="hh-search-empty">暂时没有标签。</p>
            <?php endif; ?>
          </div>
        </section>

        <div class="hh-search-discovery">
          <section class="hh-search-group hh-search-latest" aria-labelledby="hh-search-latest-title">
            <div class="hh-search-card-head">
              <h6 id="hh-search-latest-title">最新文章</h6>
              <span>JUST IN</span>
            </div>
            <div class="hh-search-card">
              <?php if (! empty($hhSearchLatest)): ?>
                <ol class="hh-search-posts">
                  <?php foreach ($hhSearchLatest as $hhSearchIndex => $hhSearchItem): ?>
                    <li class="hh-search-post">
                      <a href="<?php echo htmlspecialchars($hhSearchItem['url'], ENT_QUOTES, 'UTF-8'); ?>"
                        title="<?php echo htmlspecialchars($hhSearchItem['title'], ENT_QUOTES, 'UTF-8'); ?>">
                        <span
                          class="hh-search-index"><?php echo str_pad((string) ($hhSearchIndex + 1), 2, '0', STR_PAD_LEFT); ?></span>
                        <span class="hh-search-post-main">
                          <span
                            class="hh-search-post-title"><?php echo htmlspecialchars($hhSearchItem['title'], ENT_QUOTES, 'UTF-8'); ?></span>
                          <span
                            class="hh-search-post-meta"><?php echo htmlspecialchars($hhSearchItem['date'], ENT_QUOTES, 'UTF-8'); ?></span>
                        </span>
                        <i class="iconfont icon-qianwang" aria-hidden="true"></i>
                      </a>
                    </li>
                  <?php endforeach; ?>
                </ol>
              <?php else: ?>
                <p class="hh-search-empty">暂时没有可展示的最新文章。</p>
              <?php endif; ?>
            </div>
          </section>

          <section class="hh-search-group hh-search-hot" aria-labelledby="hh-search-hot-title">
            <div class="hh-search-card-head">
              <h6 id="hh-search-hot-title">热门文章</h6>
              <span>MOST READ</span>
            </div>
            <div class="hh-search-card">
              <?php if (! empty($hhSearchHot)): ?>
                <ol class="hh-search-posts">
                  <?php foreach ($hhSearchHot as $hhSearchIndex => $hhSearchItem): ?>
                    <li class="hh-search-post">
                      <a href="<?php echo htmlspecialchars($hhSearchItem['url'], ENT_QUOTES, 'UTF-8'); ?>"
                        title="<?php echo htmlspecialchars($hhSearchItem['title'], ENT_QUOTES, 'UTF-8'); ?>"
                        style="--hh-heat: <?php echo (int) $hhSearchItem['heat']; ?>%;">
                        <span
                          class="hh-search-index"><?php echo str_pad((string) ($hhSearchIndex + 1), 2, '0', STR_PAD_LEFT); ?></span>
                        <span class="hh-search-post-main">
                          <span
                            class="hh-search-post-title"><?php echo htmlspecialchars($hhSearchItem['title'], ENT_QUOTES, 'UTF-8'); ?></span>
                        </span>
                        <span
                          class="hh-search-views"><?php echo number_format($hhSearchItem['views']); ?><small>浏览</small></span>
                        <span class="hh-search-heat" aria-hidden="true"></span>
                      </a>
                    </li>
                  <?php endforeach; ?>
                </ol>
              <?php else: ?>
                <p class="hh-search-empty">暂时没有可展示的热门文章。</p>
              <?php endif; ?>
            </div>
          </section>
        </div>
      </div>
    </div>
  </div>
  <div class="pop-tool-overlay-bg"></div>
</div>