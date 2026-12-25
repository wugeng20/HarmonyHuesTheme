<?php

/**
 * Harmony Hues主题 - 主题设置备份 / 导入导出
 *
 * @author  星语社长
 * @link    https://biibii.cn
 * @update  2026-11-07 18:00:00
 */
if ( ! defined('__TYPECHO_ROOT_DIR__')) {
    exit;
}

define('THEME_URL', str_replace('//usr', '/usr', str_replace(Helper::options()->siteUrl, Helper::options()->rootUrl.'/', Helper::options()->themeUrl)));
$str1 = explode('/themes/', (THEME_URL.'/'));
$str2 = explode('/', $str1[1]);
define('THEME_NAME', $str2[0]);

$name = THEME_NAME;
$db = Typecho_Db::get();
$sjdq = $db->fetchRow($db->select()->from('table.options')->where('name = ?', 'theme:'.$name));
$ysj = $sjdq['value'];

/**
 * 只保留合法键名与标量/数组值，避免把任意结构写进 options
 *
 * @param mixed $data
 * @param int   $depth
 * @return mixed
 */
function hhb_sanitize_config($data, $depth = 0)
{
    if ($depth > 4) {
        return null;
    }

    if (is_array($data)) {
        $out = array();
        foreach ($data as $key => $value) {
            if (is_string($key) && ! preg_match('/^[A-Za-z][A-Za-z0-9_]*$/', $key)) {
                continue;
            }
            $clean = hhb_sanitize_config($value, $depth + 1);
            if (null !== $clean) {
                $out[$key] = $clean;
            }
        }

        return $out;
    }

    if (is_string($data) || is_int($data) || is_float($data) || is_bool($data)) {
        return $data;
    }

    return null;
}

if (isset($_POST['type'])) {
    switch ($_POST['type']) {
        case '备份模板':
            if ($db->fetchRow($db->select()->from('table.options')->where('name = ?', 'theme:'.$name.'bf'))) {
                $update = $db->update('table.options')->rows(array('value' => $ysj))->where('name = ?', 'theme:'.$name.'bf');
                $db->query($update);
                echo '<script>let flag = confirm("备份更新成功!"); if (flag || !flag) window.location.href = "'.Helper::options()->adminUrl.'options-theme.php'.'";</script>';
            } else {
                if ($ysj) {
                    $insert = $db->insert('table.options')->rows(array('name' => 'theme:'.$name.'bf', 'user' => '0', 'value' => $ysj));
                    $db->query($insert);
                    echo '<script>let flag = confirm("备份成功!"); if (flag || !flag) window.location.href = "'.Helper::options()->adminUrl.'options-theme.php'.'";</script>';
                }
            }
            break;
        case '还原备份':
            if ($db->fetchRow($db->select()->from('table.options')->where('name = ?', 'theme:'.$name.'bf'))) {
                $sjdub = $db->fetchRow($db->select()->from('table.options')->where('name = ?', 'theme:'.$name.'bf'));
                $bsj = $sjdub['value'];
                $update = $db->update('table.options')->rows(array('value' => $bsj))->where('name = ?', 'theme:'.$name);
                $db->query($update);
                echo '<script>let flag = confirm("恢复成功！"); if (flag || !flag) window.location.href = "'.Helper::options()->adminUrl.'options-theme.php'.'";</script>';
            } else {
                echo '<script>let flag = confirm("未备份过数据，无法恢复！"); if (flag || !flag) window.location.href = "'.Helper::options()->adminUrl.'options-theme.php'.'";</script>';
            }
            break;
        case '删除备份':
            if ($db->fetchRow($db->select()->from('table.options')->where('name = ?', 'theme:'.$name.'bf'))) {
                $delete = $db->delete('table.options')->where('name = ?', 'theme:'.$name.'bf');
                $db->query($delete);
                echo '<script>let flag = confirm("删除成功！"); if (flag || !flag) window.location.href = "'.Helper::options()->adminUrl.'options-theme.php'.'";</script>';
            } else {
                echo '<script>let flag = confirm("没有备份内容，无法删除！"); if (flag || !flag) window.location.href = "'.Helper::options()->adminUrl.'options-theme.php'.'";</script>';
            }
            break;
        case '导入配置':
            $raw = '';

            // 1) 粘贴的文本优先，2) 其次读上传文件
            if (isset($_POST['hhConfigJson'])) {
                $raw = trim((string) $_POST['hhConfigJson']);
            }

            if ('' === $raw && isset($_FILES['hhConfigFile']) && is_array($_FILES['hhConfigFile'])
                && UPLOAD_ERR_OK === $_FILES['hhConfigFile']['error']) {
                $tmp = $_FILES['hhConfigFile']['tmp_name'];
                if (is_uploaded_file($tmp) && filesize($tmp) <= 1024 * 512) {
                    $raw = trim((string) file_get_contents($tmp));
                }
            }

            // 去掉可能存在的 UTF-8 BOM，Windows 记事本导出的 JSON 常带 BOM
            $raw = preg_replace('/^\xEF\xBB\xBF/', '', $raw);
            $raw = trim($raw);

            $imported = '' === $raw ? null : json_decode($raw, true);

            // 兼容带包装的导出文件：{"settings": {...}}
            if (is_array($imported) && isset($imported['settings']) && is_array($imported['settings'])) {
                $imported = $imported['settings'];
            }

            if (! is_array($imported) || ! $imported || ! array_filter(array_keys($imported), 'is_string')) {
                echo '<script>let flag = confirm("导入失败：内容不是有效的 JSON 配置！"); if (flag || !flag) window.location.href = "'.Helper::options()->adminUrl.'options-theme.php'.'";</script>';
                break;
            }

            $imported = hhb_sanitize_config($imported);
            $current = json_decode((string) $ysj, true);
            $current = is_array($current) ? $current : array();
            $merged = array_merge($current, $imported);

            // 导入前把当前配置自动存为备份，方便一键还原
            if ($ysj) {
                if ($db->fetchRow($db->select()->from('table.options')->where('name = ?', 'theme:'.$name.'bf'))) {
                    $db->query($db->update('table.options')->rows(array('value' => $ysj))->where('name = ?', 'theme:'.$name.'bf'));
                } else {
                    $db->query($db->insert('table.options')->rows(array('name' => 'theme:'.$name.'bf', 'user' => '0', 'value' => $ysj)));
                }
            }

            $db->query($db->update('table.options')
                ->rows(array('value' => json_encode($merged, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)))
                ->where('name = ?', 'theme:'.$name));

            echo '<script>let flag = confirm("导入成功！共写入 '.count($imported).' 项，导入前的配置已存为备份。"); if (flag || !flag) window.location.href = "'.Helper::options()->adminUrl.'options-theme.php'.'";</script>';
            break;
    }
}

// 供导出用的当前配置（格式化后文本）
$hhExportJson = '';
$decoded = json_decode((string) $ysj, true);
if (is_array($decoded)) {
    $hhExportJson = json_encode($decoded, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
}

echo '<form id="hhbForm" class="harmonyhues-backup mb-3" action="?'.$name.'bf" method="post" enctype="multipart/form-data">
        <div class="hhb-actions">
          <input type="submit" name="type" value="备份模板" class="hhb-btn hhb-btn--backup" />
          <input type="submit" name="type" value="还原备份" class="hhb-btn hhb-btn--restore" />
          <input type="submit" name="type" value="删除备份" class="hhb-btn hhb-btn--danger" />
          <button type="button" class="hhb-btn hhb-btn--toggle" id="hhbToggle" aria-expanded="false" aria-controls="hhbIO">
            <span class="hhb-btn__text">导入 / 导出 JSON</span><span class="hhb-caret" aria-hidden="true"></span>
          </button>
        </div>

        <div class="hhb-io" id="hhbIO" hidden>
          <div class="hhb-col">
            <div class="hhb-head">
              <span class="hhb-label">导出当前配置</span>
              <span class="hhb-tools">
                <button type="button" class="hhb-btn" id="hhbCopy">复制</button>
                <button type="button" class="hhb-btn" id="hhbDownload">下载 .json</button>
              </span>
            </div>
            <textarea class="hhb-json" id="hhbExport" rows="6" readonly spellcheck="false">'
    .htmlspecialchars($hhExportJson, ENT_QUOTES, 'UTF-8').
'</textarea>
          </div>

          <div class="hhb-col">
            <div class="hhb-head">
              <span class="hhb-label">导入配置</span>
              <span class="hhb-tools">
                <label class="hhb-btn hhb-file">选择文件<input type="file" name="hhConfigFile" id="hhbFile" accept=".json,application/json"></label>
              </span>
            </div>
            <textarea class="hhb-json" name="hhConfigJson" id="hhbImport" rows="6" spellcheck="false" placeholder="在此粘贴 JSON，或先选择一个 .json 文件&#10;导入前会把当前配置自动存为备份"></textarea>
            <div class="hhb-foot">
              <input type="submit" name="type" value="导入配置" class="hhb-btn hhb-btn--primary" id="hhbImportBtn" />
              <span class="hhb-note">只接受对象形 JSON；未知字段会被忽略</span>
            </div>
          </div>
        </div>
      </form>';
