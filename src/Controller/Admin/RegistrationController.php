<?php

namespace App\Controller\Admin;

use App\Entity\AdminUser;
use App\Form\RegistrationForm;
use App\Security\AdminAuthenticator;
use App\Security\EmailVerifier;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bridge\Twig\Mime\TemplatedEmail;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Bundle\SecurityBundle\Security;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\TooManyRequestsHttpException;
use Symfony\Component\Mime\Address;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Core\User\UserInterface;
use Symfony\Component\Security\Http\Attribute\CurrentUser;
use Symfony\Contracts\Translation\TranslatorInterface;
use SymfonyCasts\Bundle\VerifyEmail\Exception\VerifyEmailExceptionInterface;
use Symfony\Component\RateLimiter\RateLimiterFactory;

#[Route('/admin')]
class RegistrationController extends AbstractController
{
    public function __construct(private readonly EmailVerifier $emailVerifier, private readonly RateLimiterFactory $emailResendLimiter)
    {
    }

    #[Route('/register', name: 'admin_register')]
    public function register(Request $request, UserPasswordHasherInterface $userPasswordHasher, Security $security, EntityManagerInterface $entityManager): Response
    {
        if ($this->getUser()) {
            return $this->redirectToRoute('admin_dashboard');
        }

        $user = new AdminUser();
        $form = $this->createForm(RegistrationForm::class, $user);
        $form->handleRequest($request);

        if ($form->isSubmitted() && $form->isValid()) {
            /** @var string $plainPassword */
            $plainPassword = $form->get('plainPassword')->getData();

            // encode the plain password
            $user->setPassword($userPasswordHasher->hashPassword($user, $plainPassword));

            $entityManager->persist($user);
            $entityManager->flush();

            // generate a signed url and email it to the user
            $this->emailVerifier->sendEmailConfirmation('admin_verify_email', $user,
                (new TemplatedEmail())
                    ->from(new Address('no-reply@termin.com.hr', 'Termin.com.hr'))
                    ->to((string) $user->getEmail())
                    ->subject('Please Confirm your Email')
                    ->htmlTemplate('admin/registration/confirmation_email.html.twig')
            );
            return $security->login($user, AdminAuthenticator::class, 'admin');
        }

        return $this->render('admin/registration/register.html.twig', [
            'registrationForm' => $form,
        ]);
    }

    #[Route('/confirmation/resend', name: 'admin_resend_confirmation')]
    public function resendConfirmationEmail(#[CurrentUser] UserInterface $adminUser): Response
    {
        $limiter = $this->emailResendLimiter->create($adminUser->getUserIdentifier());
        if (false === $limiter->consume(1)->isAccepted()) {
            $this->addFlash('error', 'Too many email requests. Please try again later.');
            return $this->redirectToRoute('admin_confirm_account');
        }

        $this->emailVerifier->sendEmailConfirmation('admin_verify_email', $adminUser,
            (new TemplatedEmail())
                ->from(new Address('no-reply@termin.com.hr', 'Termin.com.hr'))
                ->to((string) $adminUser->getEmail())
                ->subject('Please Confirm your Email')
                ->htmlTemplate('admin/registration/confirmation_email.html.twig')
        );
        return $this->redirectToRoute('admin_confirm_account');
    }

    #[Route('/confirmation', name: 'admin_confirm_account')]
    public function confirmAccountPage(Request $request): Response
    {
        return $this->render('admin/registration/unverified_user.html.twig');
    }

    #[Route('/verify/email', name: 'admin_verify_email')]
    public function verifyUserEmail(Request $request, TranslatorInterface $translator): Response
    {
        $this->denyAccessUnlessGranted('IS_AUTHENTICATED_FULLY');

        // validate email confirmation link, sets User::isVerified=true and persists
        try {
            /** @var AdminUser $user */
            $user = $this->getUser();
            $this->emailVerifier->handleEmailConfirmation($request, $user);
        } catch (VerifyEmailExceptionInterface $exception) {
            $this->addFlash('verify_email_error', $exception->getReason());

            return $this->redirectToRoute('admin_dashboard');
        }

        $this->addFlash('success', $translator->trans('Your email address has been verified.'));
        return $this->redirectToRoute('admin_dashboard');
    }
}
