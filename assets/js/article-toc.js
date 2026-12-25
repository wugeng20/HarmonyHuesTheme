/* ------------------------------------
 * Harmony Hues主题
 *
 * @author  星语社长
 * @link    https://biibii.cn
 * @update  2024-7-6 18:00:04
 * --------------------------------- */
(function ($) {
  'use strict';

  $(function () {
    var $window = $(window);
    var $headings = $('[id^="heading-"]');
    var $catalogItems = $('.atoc-list a');

    if (!$headings.length || !$catalogItems.length) {
      return;
    }

    function setActiveCatalogItem() {
      var scrollPosition = $window.scrollTop() + 100;
      var $activeItem = $();

      $headings.each(function () {
        if ($(this).offset().top <= scrollPosition) {
          $activeItem = $catalogItems.filter('[data-target="' + this.id + '"]');
        }
      });

      $catalogItems.removeClass('active');
      $activeItem.addClass('active');
    }

    var updatePending = false;
    $window.on('scroll', function () {
      if (updatePending) {
        return;
      }
      updatePending = true;
      window.requestAnimationFrame(function () {
        setActiveCatalogItem();
        updatePending = false;
      });
    });

    setActiveCatalogItem();

    // 不在文章视口消失
    if (typeof window.IntersectionObserver !== 'function') {
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        $('.widget-toc-main').toggle(entry.isIntersecting);
      });
    });

    var targetElement = document.querySelector('#post');
    if (targetElement) {
      observer.observe(targetElement);
    }
  });
})(jQuery);