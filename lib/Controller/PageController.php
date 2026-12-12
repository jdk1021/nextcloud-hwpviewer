<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\HwpViewer\Controller;

use OCA\HwpViewer\AppInfo\Application;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\Attribute\NoCSRFRequired;
use OCP\AppFramework\Http\TemplateResponse;
use OCP\AppFramework\Services\IInitialState;
use OCP\Files\File;
use OCP\Files\IRootFolder;
use OCP\IRequest;
use OCP\IUserSession;
use OCP\Util;

class PageController extends Controller {
	public function __construct(
		IRequest $request,
		private IRootFolder $rootFolder,
		private IInitialState $initialState,
		private IUserSession $userSession,
	) {
		parent::__construct(Application::APP_ID, $request);
	}

	#[NoAdminRequired]
	#[NoCSRFRequired]
	#[FrontpageRoute(verb: 'GET', url: '/edit/{fileId}')]
	public function edit(int $fileId): TemplateResponse {
		$userFolder = $this->rootFolder->getUserFolder($this->userSession->getUser()->getUID());
		$node = $userFolder->getFirstNodeById($fileId);
		$found = $node instanceof File
			&& $node->isReadable()
			&& preg_match('/\.hwpx?$/i', $node->getName()) === 1;

		$this->initialState->provideInitialState('file', $found ? [
			'path' => $userFolder->getRelativePath($node->getPath()),
			'name' => $node->getName(),
			'canUpdate' => $node->isUpdateable(),
			'canCreate' => $node->getParent()->isCreatable(),
		] : null);

		Util::addScript(Application::APP_ID, 'hwpviewer-edit');
		Util::addStyle(Application::APP_ID, 'hwpviewer');
		return new TemplateResponse(
			Application::APP_ID,
			'edit',
			[],
			TemplateResponse::RENDER_AS_USER,
			$found ? Http::STATUS_OK : Http::STATUS_NOT_FOUND,
		);
	}
}
