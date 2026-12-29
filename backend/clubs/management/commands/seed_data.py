from django.core.management.base import BaseCommand
from accounts.models import User
from clubs.models import Club
from memberships.models import Membership


class Command(BaseCommand):
    help = "Seeds the database with initial users, clubs, and memberships"

    def handle(self, *args, **kwargs):
        self.stdout.write("Seeding database...")

        # 1. Create Users
        users_data = [
            {
                "email": "admin@university.edu",
                "name": "System Admin",
                "role": "ADMIN",
                "is_staff": True,
                "is_superuser": True,
            },
            {
                "email": "manager.robotics@university.edu",
                "name": "Robotics Manager",
                "role": "CLUB_MANAGER",
            },
            {
                "email": "manager.debate@university.edu",
                "name": "Debate Manager",
                "role": "CLUB_MANAGER",
            },
            {
                "email": "student1@university.edu",
                "name": "Student One",
                "role": "STUDENT",
            },
            {
                "email": "student2@university.edu",
                "name": "Student Two",
                "role": "STUDENT",
            },
        ]

        user_objects = {}
        for data in users_data:
            email = data.pop("email")
            name = data.pop("name")
            user, created = User.objects.get_or_create(
                email=email,
                defaults={"name": name, **data},
            )
            if created:
                user.set_password("Pass1234!")
                user.save()
                self.stdout.write(self.style.SUCCESS(f"Created user: {email}"))
            else:
                self.stdout.write(f"User already exists: {email}")
            
            user_objects[email] = user

        # 2. Create Clubs
        clubs_data = [
            {
                "name": "Robotics Club",
                "slug": "robotics-club",
                "description": "Designing autonomous rovers, drones, and embedded systems in the Faculty of Mathematical and Physical Sciences lab.",
                "category": "TECHNOLOGY",
                "manager": user_objects["manager.robotics@university.edu"],
                "contact_email": "robotics@university.edu",
                "website": "https://robotics.university.edu",
                "social_links": {
                    "facebook": "https://facebook.com/unirobotics",
                    "github": "https://github.com/unirobotics",
                },
                "is_published": True,
            },
            {
                "name": "Debate Society",
                "slug": "debate-society",
                "description": "Parliamentary debate training, weekly public motions at the TSC amphitheatre, and national inter-university tournaments.",
                "category": "ACADEMIC",
                "manager": user_objects["manager.debate@university.edu"],
                "contact_email": "debate@university.edu",
                "website": "https://debate.university.edu",
                "social_links": {
                    "facebook": "https://facebook.com/unidebate",
                },
                "is_published": True,
            },
            {
                "name": "Photography Club",
                "slug": "photography-club",
                "description": "Documenting campus lake biodiversity, darkroom film walks, and annual visual exhibitions at the Zahir Raihan Auditorium.",
                "category": "ARTS",
                "manager": user_objects["manager.robotics@university.edu"],
                "contact_email": "photo@university.edu",
                "website": "https://photo.university.edu",
                "social_links": {
                    "facebook": "https://facebook.com/uniphoto",
                },
                "is_published": True,
            },
            {
                "name": "Language Club",
                "slug": "language-club",
                "description": "Building fluency in Bangla, English, and foreign languages through conversation circles, translation workshops, and cultural exchanges.",
                "category": "ACADEMIC",
                "manager": None,
                "contact_email": "language@university.edu",
                "website": "https://language.university.edu",
                "social_links": {},
                "is_published": True,
            },
            {
                "name": "Journalism Club",
                "slug": "journalism-club",
                "description": "Reporting campus news, long-form features, investigative stories, and editorial workshops for aspiring student journalists.",
                "category": "ACADEMIC",
                "manager": None,
                "contact_email": "journalism@university.edu",
                "website": "https://journalism.university.edu",
                "social_links": {},
                "is_published": True,
            },
            {
                "name": "Sports Club",
                "slug": "sports-club",
                "description": "Organizing inter-hall cricket, football, badminton, and athletics tournaments alongside weekly training sessions at the central field.",
                "category": "SPORTS",
                "manager": None,
                "contact_email": "sports@university.edu",
                "website": "https://sports.university.edu",
                "social_links": {},
                "is_published": True,
            },
            {
                "name": "Dance Club",
                "slug": "dance-club",
                "description": "Practicing classical, folk, and contemporary choreography for university festivals, cultural evenings, and national competitions.",
                "category": "ARTS",
                "manager": None,
                "contact_email": "dance@university.edu",
                "website": "https://dance.university.edu",
                "social_links": {},
                "is_published": True,
            },
            {
                "name": "Music Club",
                "slug": "music-club",
                "description": "Bringing together vocalists, instrumentalists, and acoustic bands for regular jamming sessions and open-air campus concerts.",
                "category": "ARTS",
                "manager": None,
                "contact_email": "music@university.edu",
                "website": "https://music.university.edu",
                "social_links": {},
                "is_published": True,
            },
            {
                "name": "Art and Dramatics Club",
                "slug": "art-and-dramatics-club",
                "description": "Staging original plays, street theatre, set design, painting, and sculpture showcases across campus cultural venues.",
                "category": "ARTS",
                "manager": None,
                "contact_email": "drama@university.edu",
                "website": "https://drama.university.edu",
                "social_links": {},
                "is_published": True,
            },
            {
                "name": "Programming Club",
                "slug": "programming-club",
                "description": "Hosting competitive programming contests, algorithm study groups, hackathons, and open-source software development sessions.",
                "category": "TECHNOLOGY",
                "manager": None,
                "contact_email": "programming@university.edu",
                "website": "https://programming.university.edu",
                "social_links": {},
                "is_published": True,
            },
            {
                "name": "JU Chess Club",
                "slug": "ju-chess-club",
                "description": "Weekly classical, rapid, and blitz tournaments, endgame study circles, and inter-university chess fixtures across campus.",
                "category": "SPORTS",
                "manager": None,
                "contact_email": "chess@university.edu",
                "website": "https://chess.university.edu",
                "social_links": {},
                "is_published": True,
            },
        ]

        club_objects = {}
        for data in clubs_data:
            club, created = Club.objects.get_or_create(
                slug=data["slug"],
                defaults=data,
            )
            if created:
                self.stdout.write(self.style.SUCCESS(f"Created club: {club.name}"))
            else:
                self.stdout.write(f"Club already exists: {club.name}")
            club_objects[club.slug] = club

        # 3. Create Sample Memberships (matching frontend mockServer.js & LoginPage)
        memberships_data = [
            {
                "student": user_objects["student1@university.edu"],
                "club": club_objects["robotics-club"],
                "status": "APPROVED",
            },
            {
                "student": user_objects["student2@university.edu"],
                "club": club_objects["robotics-club"],
                "status": "PENDING",
            },
            {
                "student": user_objects["student1@university.edu"],
                "club": club_objects["debate-society"],
                "status": "PENDING",
            },
        ]

        for m_data in memberships_data:
            membership, created = Membership.objects.get_or_create(
                student=m_data["student"],
                club=m_data["club"],
                defaults={"status": m_data["status"]},
            )
            if created:
                self.stdout.write(
                    self.style.SUCCESS(
                        f"Created membership: {membership.student.email} -> {membership.club.slug} ({membership.status})"
                    )
                )
            else:
                self.stdout.write(
                    f"Membership already exists: {membership.student.email} -> {membership.club.slug}"
                )

        self.stdout.write(self.style.SUCCESS("Database seeded successfully!"))