<?php

namespace App\EventSubscriber;

use Symfony\Component\EventDispatcher\EventSubscriberInterface;
use Symfony\Component\HttpKernel\Event\RequestEvent;
use Symfony\Component\HttpKernel\KernelEvents;

class LocaleSubscriber implements EventSubscriberInterface
{
    private $defaultLocale;
    private $supportedLocales;

    public function __construct(string $defaultLocale = 'en')
    {
        $this->defaultLocale = $defaultLocale;
        $this->supportedLocales = ['en', 'hr'];
    }

    public function onKernelRequest(RequestEvent $event)
    {
        $request = $event->getRequest();

        // Skip non-master requests (like sub-requests)
        if (!$event->isMainRequest()) {
            return;
        }

        // Try to get locale from session
        if ($request->hasSession() && $locale = $request->getSession()->get('_locale')) {
            $request->setLocale($locale);
            return;
        }

        // Try to get locale from browser preferences
        $preferredLanguage = $request->getPreferredLanguage($this->supportedLocales);
        if ($preferredLanguage) {
            $request->setLocale($preferredLanguage);
            if ($request->hasSession()) {
                $request->getSession()->set('_locale', $preferredLanguage);
            }
            return;
        }

        // Fall back to default locale
        $request->setLocale($this->defaultLocale);
        if ($request->hasSession()) {
            $request->getSession()->set('_locale', $this->defaultLocale);
        }
    }

    public static function getSubscribedEvents()
    {
        return [
            KernelEvents::REQUEST => [['onKernelRequest', 20]],
        ];
    }
}
