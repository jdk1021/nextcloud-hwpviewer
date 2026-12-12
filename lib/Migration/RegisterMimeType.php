<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\HwpViewer\Migration;

use OCP\Files\IMimeTypeLoader;
use OCP\Migration\IOutput;
use OCP\Migration\IRepairStep;

class RegisterMimeType implements IRepairStep {
	private const MIMES = [
		'hwp' => 'application/x-hwp',
		'hwpx' => 'application/hwp+zip',
	];

	public function __construct(
		private IMimeTypeLoader $mimeTypeLoader,
	) {
	}

	public function getName(): string {
		return 'Register HWP and HWPX mimetypes';
	}

	public function run(IOutput $output): void {
		// Keep mappings that an administrator or another app already defined.
		$mapping = $this->merge('mimetypemapping.json', array_map(fn (string $mime) => [$mime], self::MIMES));
		$this->merge('mimetypealiases.json', array_fill_keys(array_values(self::MIMES), 'x-office/document'));

		foreach (array_keys(self::MIMES) as $extension) {
			$mimeId = $this->mimeTypeLoader->getId($mapping[$extension][0]);
			$this->mimeTypeLoader->updateFilecache($extension, $mimeId);
		}
	}

	private function merge(string $file, array $defaults): array {
		$path = \OC::$configDir . $file;
		$current = [];
		if (file_exists($path)) {
			$current = json_decode((string)file_get_contents($path), true);
			if (!is_array($current)) {
				throw new \RuntimeException('Refusing to overwrite invalid JSON in ' . $path);
			}
		}
		$merged = $current + $defaults;
		if ($merged !== $current) {
			if (file_put_contents($path, json_encode($merged, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES), LOCK_EX) === false) {
				throw new \RuntimeException('Could not write ' . $path);
			}
		}
		return $merged;
	}
}
