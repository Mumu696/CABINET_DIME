<?php

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Mailer\MailerInterface;
use Symfony\Component\Mime\Email;
use Symfony\Component\Validator\Constraints as Assert;
use Symfony\Component\Validator\Constraints\NotBlank;

use Symfony\Component\Form\Extension\Core\Type\TextType;
use Symfony\Component\Form\Extension\Core\Type\EmailType;
use Symfony\Component\Form\Extension\Core\Type\ChoiceType;
use Symfony\Component\Form\Extension\Core\Type\DateType;
use Symfony\Component\Form\Extension\Core\Type\TextareaType;
use Symfony\Component\Form\Extension\Core\Type\SubmitType;
use Symfony\Component\Form\Extension\Core\Type\NumberType;
use App\Entity\Prestation;
use App\Entity\Contact;
use Detection\MobileDetect;
use App\Entity\Avis;
use Doctrine\ORM\EntityManagerInterface;

class MainController extends AbstractController
{
    #[Route('/', name: 'app_home')]
    public function index(Request $request, MailerInterface $mailer, EntityManagerInterface $em): Response
    {
        $detect = new MobileDetect();
        
        // Si c'est un mobile, on renvoie vers la version React
        if ($detect->isMobile()) {
            return $this->render('main/mobile.html.twig');
        }
        
        $photosResponsable = [
        'mumu1.jpg',
        'mumu2.jpg',
        'mumu3.jpg'
    ];
        
        // En production, vous utiliserez la base de données
        $prestations = [
            ['title' => 'Consultation juridique', 'description' => 'Analyse de votre situation juridique et conseils personnalisés', 'icon' => 'fa-gavel'],
            ['title' => 'Rédaction d\'actes', 'description' => 'Rédaction de contrats, testaments, actes divers', 'icon' => 'fa-file-contract'],
            ['title' => 'Représentation en justice', 'description' => 'Accompagnement et représentation devant les tribunaux', 'icon' => 'fa-balance-scale'],
        ];

        $contact = [
            'address' => 'Immeuble Ancien CAMAIR en face de la PJ (1er etage, 2eme porte a droite) Douala-Bonanjo',
            'phone' => '+237 2 33 43 81 18 / +237 6 99 92 78 00',
            'email' => 'dimecm@yahoo.fr',
            'hours' => "Lundi-Vendredi: 9h-18h\nSamedi: 9h-13h"
        ];

        $form = $this->createFormBuilder()
        ->add('nom', TextType::class, [
        'constraints' => [new Assert\NotBlank()]
    ])
    ->add('prenom', TextType::class, [
        'constraints' => [new Assert\NotBlank()]
    ])
        ->add('email', EmailType::class, [
        'constraints' => [new Assert\NotBlank(), new Assert\Email()]])
        ->add('telephone', TextType::class, ['required' => false])
        ->add('prestation', ChoiceType::class, [
            'choices' => [
                'Consultation juridique' => 'consultation',
                'Rédaction d\'actes' => 'redaction',
                'Représentation en justice' => 'representation',
            ],
            'label' => 'Type de prestation'
        ])
        ->add('date', DateType::class, ['widget' => 'single_text'])
        ->add('message', TextareaType::class, ['required' => false])
        ->add('envoyer', SubmitType::class, ['label' => 'Demander un RDV'])
        ->getForm();

    $form->handleRequest($request);

    if ($form->isSubmitted() && $form->isValid()) {
        $data = $form->getData();

        // Ajoutez une vérification de l'email
    $fromEmail = $data['email'] ?? 'no-reply@dimecm@yahoo.fr';
        
        // Envoi d'email
        $email = (new Email())
            ->from($fromEmail)
            ->to('dimecm@yahoo.fr')
            ->subject('Nouvelle demande de RDV')
            ->html($this->renderView('emails/rdv.html.twig', [
                'data' => $data
            ]));

         try {
        $mailer->send($email);
        $this->addFlash('success', 'Votre demande de rendez-vous a bien été envoyée.');
    } catch (\Exception $e) {
        $this->addFlash('error', 'Une erreur est survenue lors de l\'envoi de votre demande.');
    }
    
    return $this->redirectToRoute('app_home');
}

    $avis = [
    [
        'nom' => 'Marie L.',
        'commentaire' => 'Professionnalisme et écoute. Maître DIME m\'a accompagnée avec bienveillance dans une affaire délicate.',
        'note' => 5
    ],
    [
        'nom' => 'Pierre K.',
        'commentaire' => 'Excellente expertise juridique. Je recommande vivement ce cabinet pour sa réactivité.',
        'note' => 4
    ],
];

    $avisForm = $this->createFormBuilder()
    ->add('nom', TextType::class, ['label' => 'Votre nom'])
    ->add('note', NumberType::class, [
        'label' => 'Note (1-5)',
        'attr' => ['min' => 1, 'max' => 5]
    ])
    ->add('commentaire', TextareaType::class, ['label' => 'Votre avis'])
    ->add('submit', SubmitType::class, ['label' => 'Envoyer'])
    ->getForm();

$avisForm->handleRequest($request);

if ($avisForm->isSubmitted() && $avisForm->isValid()) {
    // Ici vous pourriez enregistrer en base de données
    $data = $avisForm->getData();
        
        $avis = new Avis();
        $avis->setNom($data['nom']);
        $avis->setNote($data['note']);
        $avis->setCommentaire($data['commentaire']);
        $avis->setDateCreation(new \DateTime());

        $em->persist($avis);
        $em->flush();
    
    $this->addFlash('success', 'Merci pour votre avis !');
    return $this->redirectToRoute('app_home');
}

        // Récupérez les avis depuis la base de données
    $avisRepository = $em->getRepository(Avis::class);
    $tousLesAvis = $avisRepository->findBy([], ['dateCreation' => 'DESC']);

        return $this->render('main/index.html.twig', [
            'prestations' => $prestations,
            'contact' => $contact,
            'rdvForm' => $form->createView(),
            'photosResponsable' => $photosResponsable,
            'avis' => $tousLesAvis,
            'avisForm' => $avisForm->createView(),
        ]);
    }
}
